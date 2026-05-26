import { prisma } from '@repo/database';
import { v4 as uuidv4 } from 'uuid';
import AiCacheService from '../cache/AiCacheService';
import { RetrievalService } from '../retrieval/RetrievalService';
import AiQueueService from '../workers/AiQueueService';
import { PLAYBOOK_REGISTRY } from './PlaybookRegistry';

export interface StepState {
  stepId: string;
  name: string;
  status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'ROLLEDBACK';
  explanation: string;
  result?: any;
  error?: string;
}

export interface PlaybookExecutionState {
  executionId: string;
  playbookId: string;
  channelId: string;
  tenantId: string;
  status: 'DRAFT' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'ROLLEDBACK';
  inputParams: any;
  stepStates: StepState[];
  createdAt: number;
  completedAt?: number;
}

export class PlaybookEngineService {
  private static getCacheKey(executionId: string): string {
    return `playbook:exec:${executionId}`;
  }

  /**
   * Generates a proposed playbook execution draft.
   * Gathers operational context and generates explainable action steps.
   */
  static async draft(
    playbookId: string,
    channelId: string,
    tenantId: string,
    inputParams: any = {}
  ): Promise<PlaybookExecutionState> {
    const playbook = PLAYBOOK_REGISTRY[playbookId];
    if (!playbook) {
      throw new Error(`Playbook with ID "${playbookId}" is not registered.`);
    }

    const executionId = uuidv4();

    // 1. Gather context using RetrievalService to drive explainability
    let retrievalContext = '';
    try {
      const retrievalService = new RetrievalService();
      const results = await retrievalService.retrieve(channelId);
      retrievalContext = typeof results === 'string' ? results : JSON.stringify(results);
    } catch (e) {
      retrievalContext = 'No retrieval context available.';
    }

    const mockContext = {
      candidates: [
        { id: 'usr-vol-1', firstName: 'Sarah', lastName: 'Jenkins', email: 'sarah@church.org' },
        { id: 'usr-vol-2', firstName: 'David', lastName: 'Miller', email: 'david@church.org' },
        { id: 'usr-vol-3', firstName: 'Emily', lastName: 'Taylor', email: 'emily@church.org' },
      ],
      retrievalContext,
    };

    // 2. Map steps to proposed states with explainability logs
    const stepStates: StepState[] = playbook.steps.map((step) => ({
      stepId: step.id,
      name: step.name,
      status: 'PENDING',
      explanation: step.explain(mockContext, inputParams),
    }));

    const executionState: PlaybookExecutionState = {
      executionId,
      playbookId,
      channelId,
      tenantId,
      status: 'DRAFT',
      inputParams,
      stepStates,
      createdAt: Date.now(),
    };

    // 3. Save draft to Redis for transient lifecycle tracking (24-hour TTL)
    await AiCacheService.set(this.getCacheKey(executionId), JSON.stringify(executionState), 86400);

    return executionState;
  }

  /**
   * Approves and executes a pending playbook draft.
   * Processes steps sequentially, with automatic fail-safe rollbacks on failures.
   */
  static async execute(executionId: string, userId: string): Promise<PlaybookExecutionState> {
    const cacheKey = this.getCacheKey(executionId);
    const cached = await AiCacheService.get<string>(cacheKey);
    if (!cached) {
      throw new Error(`Draft execution "${executionId}" not found or expired.`);
    }

    const state: PlaybookExecutionState = JSON.parse(cached);
    if (state.status !== 'DRAFT') {
      throw new Error(`Cannot execute playbook in status "${state.status}". Only DRAFT state can be executed.`);
    }

    const playbook = PLAYBOOK_REGISTRY[state.playbookId];
    if (!playbook) {
      throw new Error(`Playbook with ID "${state.playbookId}" is no longer registered.`);
    }

    state.status = 'RUNNING';
    await AiCacheService.set(cacheKey, JSON.stringify(state), 86400);

    // Sequential step execution with transaction-like rollback on failure
    for (const stepState of state.stepStates) {
      const stepDef = playbook.steps.find((s) => s.id === stepState.stepId);
      if (!stepDef) {
        throw new Error(`Step definition for "${stepState.stepId}" is missing.`);
      }

      stepState.status = 'RUNNING';
      await AiCacheService.set(cacheKey, JSON.stringify(state), 86400);

      try {
        const result = await stepDef.action(state.tenantId, state.inputParams, state.stepStates);
        stepState.status = 'COMPLETED';
        stepState.result = result;
        await AiCacheService.set(cacheKey, JSON.stringify(state), 86400);
      } catch (err: any) {
        stepState.status = 'FAILED';
        stepState.error = err.message || String(err);
        state.status = 'FAILED';
        await AiCacheService.set(cacheKey, JSON.stringify(state), 86400);

        // Fail-safe automatic rollback for already-completed steps
        await this.rollbackInternal(state, userId);
        throw err;
      }
    }

    state.status = 'COMPLETED';
    state.completedAt = Date.now();
    await AiCacheService.set(cacheKey, JSON.stringify(state), 86400);

    // 1. Audit log persistence in database
    await prisma.auditLog.create({
      data: {
        tenantId: state.tenantId,
        userId,
        action: 'PLAYBOOK_EXECUTED',
        details: JSON.stringify(state),
      },
    });

    // 2. Trigger asynchronous rolling summary due to playbook completion
    try {
      await AiQueueService.enqueue({
        type: 'ROLLING_SUMMARY',
        channelId: state.channelId,
        triggerType: 'PlaybookCompleted',
        timestamp: Date.now(),
      });
    } catch (e) {
      // Gracefully capture queue enqueuing errors
    }

    return state;
  }

  /**
   * Performs manual rollback/undo of an executed playbook.
   */
  static async rollback(executionId: string, userId: string): Promise<PlaybookExecutionState> {
    const cacheKey = this.getCacheKey(executionId);
    let state: PlaybookExecutionState;

    const cached = await AiCacheService.get<string>(cacheKey);
    if (cached) {
      state = JSON.parse(cached);
    } else {
      // Fetch from audit logs if cache expired
      const audit = await prisma.auditLog.findFirst({
        where: { action: 'PLAYBOOK_EXECUTED', details: { contains: executionId } },
        orderBy: { createdAt: 'desc' },
      });
      if (!audit || !audit.details) {
        throw new Error(`Execution "${executionId}" not found in cache or audit logs.`);
      }
      state = JSON.parse(audit.details);
    }

    await this.rollbackInternal(state, userId);
    return state;
  }

  /**
   * Internal routine that handles undo operations in reverse sequence.
   */
  private static async rollbackInternal(state: PlaybookExecutionState, userId: string): Promise<void> {
    const playbook = PLAYBOOK_REGISTRY[state.playbookId];
    if (!playbook) return;

    // Traverse steps in reverse order to undo operations cleanly
    const stepsToRollback = [...state.stepStates].reverse();

    for (const stepState of stepsToRollback) {
      if (stepState.status === 'COMPLETED') {
        const stepDef = playbook.steps.find((s) => s.id === stepState.stepId);
        if (stepDef) {
          try {
            await stepDef.rollback(state.tenantId, stepState.result);
            stepState.status = 'ROLLEDBACK';
          } catch (e) {
            stepState.status = 'FAILED';
            stepState.error = `Rollback error: ${e instanceof Error ? e.message : String(e)}`;
          }
        }
      }
    }

    state.status = 'ROLLEDBACK';
    await AiCacheService.set(this.getCacheKey(state.executionId), JSON.stringify(state), 86400);

    // Persist final rolled-back status in permanent DB AuditLogs
    await prisma.auditLog.create({
      data: {
        tenantId: state.tenantId,
        userId,
        action: 'PLAYBOOK_ROLLEDBACK',
        details: JSON.stringify(state),
      },
    });
  }

  /**
   * Retrieves active execution history for a given channel context.
   */
  static async getExecutions(channelId: string): Promise<PlaybookExecutionState[]> {
    // Read from recent audit logs associated with playbooks
    const logs = await prisma.auditLog.findMany({
      where: {
        action: { in: ['PLAYBOOK_EXECUTED', 'PLAYBOOK_ROLLEDBACK'] },
        details: { contains: channelId },
      },
      take: 10,
      orderBy: { createdAt: 'desc' },
    });

    return logs.map((log) => {
      try {
        return JSON.parse(log.details || '{}');
      } catch {
        return null;
      }
    }).filter(Boolean) as PlaybookExecutionState[];
  }
}

import Redis from "ioredis";
import { RollingSummaryWorker } from "./RollingSummaryWorker";
import { MemoryCompressionWorker } from "./MemoryCompressionWorker";
import AiCacheService from "../cache/AiCacheService";

export interface AiJob {
  type: "ROLLING_SUMMARY" | "MEMORY_COMPRESSION";
  channelId: string;
  triggerType?: string;
  timestamp?: number;
}

class AiQueueService {
  private client: Redis | null = null;
  private isAvailable: boolean = false;
  private workerStarted: boolean = false;
  private queueKey = "ai:queue:tasks";

  constructor() {
    const redisUrl = process.env.REDIS_URL || "redis://127.0.0.1:6379";
    try {
      this.client = new Redis(redisUrl, {
        maxRetriesPerRequest: null,
      });
      this.client.on("ready", () => {
        this.isAvailable = true;
        console.info("✅ AiQueueService connected to Redis");
      });
      this.client.on("error", (err: any) => {
        this.isAvailable = false;
        console.warn("⚠️ AiQueueService Redis error:", err.message);
      });
      if (this.client.status === "ready") {
        this.isAvailable = true;
      }
    } catch (e) {
      console.warn("⚠️ AiQueueService failed to initialise Redis client:", e);
    }
  }

  private async ensureClient(): Promise<boolean> {
    return !!this.client && this.isAvailable;
  }

  /**
   * Enqueues a job asynchronously.
   */
  async enqueue(job: AiJob): Promise<void> {
    console.log(`[AiQueueService] Enqueuing job:`, job);
    if (!(await this.ensureClient())) {
      // Fallback: run synchronously or log error
      console.warn("[AiQueueService] Redis unavailable. Processing fallback synchronously...");
      this.processJobFallback(job);
      return;
    }

    try {
      await this.client!.lpush(this.queueKey, JSON.stringify(job));
    } catch (e) {
      console.warn("[AiQueueService] Failed to enqueue job, falling back to synchronous execution:", e);
      this.processJobFallback(job);
    }
  }

  /**
   * Starts the background worker loop.
   */
  startWorker(): void {
    if (this.workerStarted) return;
    this.workerStarted = true;
    console.info("🚀 AiQueueService background worker started");
    this.workerLoop();
  }

  private async workerLoop(): Promise<void> {
    while (true) {
      try {
        if (await this.ensureClient()) {
          const rawJob = await this.client!.rpop(this.queueKey);
          if (rawJob) {
            const job = JSON.parse(rawJob) as AiJob;
            await this.handleJob(job);
          }
        }
      } catch (e) {
        console.error("[AiQueueService] Error in worker loop:", e);
      }
      // Wait for 1 second before polling again
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }

  private async handleJob(job: AiJob): Promise<void> {
    console.log(`[AiQueueService] Dequeued and processing job: ${job.type} for channel ${job.channelId} (Trigger: ${job.triggerType || "unknown"})`);
    try {
      if (job.type === "ROLLING_SUMMARY") {
        // 1. Run the Rolling Summary generator using a new instance
        await new RollingSummaryWorker().run(job.channelId);

        // 2. Perform targeted cache invalidation for the channel's retrieval cache
        const pattern = `retrieval:${job.channelId}:*`;
        await AiCacheService.invalidateByPattern(pattern);
        console.log(`[AiQueueService] Invalidated cache for channel: ${job.channelId} with pattern ${pattern}`);
      } else if (job.type === "MEMORY_COMPRESSION") {
        await new MemoryCompressionWorker().run(job.channelId);
        const pattern = `retrieval:${job.channelId}:*`;
        await AiCacheService.invalidateByPattern(pattern);
      }
    } catch (error) {
      console.error(`[AiQueueService] Failed to process job ${job.type}:`, error);
    }
  }

  private processJobFallback(job: AiJob): void {
    // Process asynchronously using setTimeout so it doesn't block the caller
    setTimeout(async () => {
      try {
        console.log(`[AiQueueService] Processing fallback synchronously for job:`, job);
        if (job.type === "ROLLING_SUMMARY") {
          await new RollingSummaryWorker().run(job.channelId);
          await AiCacheService.invalidateByPattern(`retrieval:${job.channelId}:*`);
        } else if (job.type === "MEMORY_COMPRESSION") {
          await new MemoryCompressionWorker().run(job.channelId);
          await AiCacheService.invalidateByPattern(`retrieval:${job.channelId}:*`);
        }
      } catch (e) {
        console.error("[AiQueueService] Fallback processing failed:", e);
      }
    }, 100);
  }
}

export default new AiQueueService();

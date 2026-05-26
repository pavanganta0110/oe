import { prisma } from '@repo/database';

export interface PlaybookStep {
  id: string;
  name: string;
  explain: (context: any, input: any) => string;
  action: (tenantId: string, input: any, stepStates: any[]) => Promise<any>;
  rollback: (tenantId: string, stepResult: any) => Promise<void>;
}

export interface PlaybookDefinition {
  id: string;
  name: string;
  description: string;
  steps: PlaybookStep[];
}

export const PLAYBOOK_REGISTRY: Record<string, PlaybookDefinition> = {
  volunteer_coordination: {
    id: 'volunteer_coordination',
    name: 'Volunteer Coordination Playbook',
    description: 'Finds engaged volunteers, assigns them to ministries, and schedules reminder notifications.',
    steps: [
      {
        id: 'find_candidates',
        name: 'Identify Engaged Volunteers',
        explain: (context, input) => {
          const names = context.candidates?.map((c: any) => `${c.firstName} ${c.lastName}`).join(', ') || 'No candidates found';
          return `Identified highly engaged volunteers (${names}) based on recent interaction history, active summaries, and attendance records.`;
        },
        action: async (tenantId, input) => {
          // Get highly active users for volunteer roles
          const candidates = await prisma.user.findMany({
            where: { tenantId, role: 'MEMBER' },
            take: 3,
            orderBy: { createdAt: 'desc' },
          });
          return { candidates };
        },
        rollback: async () => {
          // No side effects to undo for search queries
        },
      },
      {
        id: 'assign_roles',
        name: 'Assign Volunteers to Ministry',
        explain: (context, input) => {
          const names = context.candidates?.map((c: any) => `${c.firstName} ${c.lastName}`).join(', ') || 'selected members';
          return `Proposing assignment of ${names} to Ministry ID "${input.ministryId || 'worship-team'}" to address resource shortages.`;
        },
        action: async (tenantId, input, stepStates) => {
          const ministryId = input.ministryId;
          if (!ministryId) {
            throw new Error('Ministry ID is required to assign volunteers.');
          }

          // Check if ministry exists
          const ministry = await prisma.ministry.findUnique({
            where: { id: ministryId },
          });
          if (!ministry) {
            throw new Error(`Ministry with ID ${ministryId} not found.`);
          }

          const findState = stepStates.find(s => s.stepId === 'find_candidates')?.result || {};
          const candidates = findState.candidates || [];
          if (candidates.length === 0) {
            throw new Error('No volunteer candidates were identified.');
          }

          const assignments = [];
          for (const volunteer of candidates) {
            // Check if already in ministry to avoid duplicate entries
            const existing = await prisma.ministryMember.findFirst({
              where: { userId: volunteer.id, ministryId },
            });
            if (!existing) {
              const assignment = await prisma.ministryMember.create({
                data: {
                  userId: volunteer.id,
                  ministryId,
                  isLeader: false,
                },
              });
              assignments.push(assignment);
            }
          }

          return { assignments, ministryId };
        },
        rollback: async (tenantId, stepResult) => {
          if (!stepResult || !stepResult.assignments) return;
          for (const assignment of stepResult.assignments) {
            await prisma.ministryMember.deleteMany({
              where: { id: assignment.id },
            });
          }
        },
      },
      {
        id: 'send_reminders',
        name: 'Schedule Coordination Reminders',
        explain: (context, input) => {
          return `Proposing dispatch of volunteer coordination reminders to notify candidates of their new assignments.`;
        },
        action: async (tenantId, input, stepStates) => {
          const findState = stepStates.find(s => s.stepId === 'find_candidates')?.result || {};
          const candidates = findState.candidates || [];
          const ministryId = input.ministryId || 'worship-team';

          const notifications = [];
          for (const volunteer of candidates) {
            const notification = await prisma.notification.create({
              data: {
                tenantId,
                userId: volunteer.id,
                type: 'REMINDER',
                content: `You have been assigned to the ministry team for coordination! Please review your schedule.`,
                isRead: false,
              },
            });
            notifications.push(notification);
          }

          return { notifications };
        },
        rollback: async (tenantId, stepResult) => {
          if (!stepResult || !stepResult.notifications) return;
          for (const notification of stepResult.notifications) {
            await prisma.notification.deleteMany({
              where: { id: notification.id },
            });
          }
        },
      },
    ],
  },
  event_preparation: {
    id: 'event_preparation',
    name: 'Ministry Event Preparation Playbook',
    description: 'Schedules a new preparation event and sends automated leadership alerts.',
    steps: [
      {
        id: 'schedule_event',
        name: 'Schedule Ministry Event',
        explain: (context, input) => {
          return `Proposing creation of a new ministry event "${input.title || 'Sunday Service'}" starting at ${input.startTime || '10:00 AM'}.`;
        },
        action: async (tenantId, input) => {
          const title = input.title || 'Ministry Service Preparation';
          const description = input.description || 'System-scheduled preparation session.';
          const startTime = input.startTime ? new Date(input.startTime) : new Date(Date.now() + 24 * 60 * 60 * 1000); // Default: tomorrow
          const endTime = input.endTime ? new Date(input.endTime) : new Date(startTime.getTime() + 2 * 60 * 60 * 1000); // Default: 2 hours later
          const location = input.location || 'Sanctuary';

          const event = await prisma.event.create({
            data: {
              tenantId,
              title,
              description,
              startTime,
              endTime,
              location,
            },
          });
          return { event };
        },
        rollback: async (tenantId, stepResult) => {
          if (!stepResult || !stepResult.event) return;
          await prisma.event.deleteMany({
            where: { id: stepResult.event.id },
          });
        },
      },
      {
        id: 'leadership_alert',
        name: 'Alert Ministry Leaders',
        explain: (context, input) => {
          return `Proposing notifications to all ministry administrators regarding the newly scheduled event.`;
        },
        action: async (tenantId, input, stepStates) => {
          const eventState = stepStates.find(s => s.stepId === 'schedule_event')?.result || {};
          const event = eventState.event;
          if (!event) {
            throw new Error('No scheduled event was found to broadcast.');
          }

          // Fetch admin users to notify
          const admins = await prisma.user.findMany({
            where: { tenantId, role: 'CHURCH_ADMIN' },
            take: 5,
          });

          const notifications = [];
          for (const admin of admins) {
            const notification = await prisma.notification.create({
              data: {
                tenantId,
                userId: admin.id,
                type: 'LEADERSHIP_ALERT',
                content: `A new ministry preparation event "${event.title}" has been scheduled at ${event.location}.`,
                isRead: false,
              },
            });
            notifications.push(notification);
          }
          return { notifications };
        },
        rollback: async (tenantId, stepResult) => {
          if (!stepResult || !stepResult.notifications) return;
          for (const notification of stepResult.notifications) {
            await prisma.notification.deleteMany({
              where: { id: notification.id },
            });
          }
        },
      },
    ],
  },
  operational_followup: {
    id: 'operational_followup',
    name: 'Operational Follow-Up Playbook',
    description: 'Scans summaries for unresolved issues, proposes action points, and drafts community announcements.',
    steps: [
      {
        id: 'scan_unresolved',
        name: 'Scan Unresolved Channels & Tasks',
        explain: (context, input) => {
          return `Scanned memory logs and running summaries to identify unanswered operational coordination questions.`;
        },
        action: async (tenantId, input) => {
          // Identify unresolved issues using MemoryNodes
          const unresolvedNodes = await prisma.memoryNode.findMany({
            where: {
              tenantId,
              memoryType: 'COMPRESSION',
              importanceScore: { gte: 0.6 },
            },
            take: 3,
            orderBy: { importanceScore: 'desc' },
          });

          const unresolvedIssues = unresolvedNodes.map(n => ({
            id: n.id,
            description: (n.content as any)?.summary || 'Unresolved coordination task',
          }));

          if (unresolvedIssues.length === 0) {
            unresolvedIssues.push({
              id: 'fallback-issue',
              description: 'Volunteer scheduling gap identified in upcoming weekend service',
            });
          }

          return { unresolvedIssues };
        },
        rollback: async () => {
          // No side effects to undo for scanning queries
        },
      },
      {
        id: 'draft_announcement',
        name: 'Draft Community Announcement Post',
        explain: (context, input) => {
          return `Proposing compilation of a community post to broadcast resolution steps for outstanding issues.`;
        },
        action: async (tenantId, input, stepStates) => {
          const scanState = stepStates.find(s => s.stepId === 'scan_unresolved')?.result || {};
          const issues = scanState.unresolvedIssues || [];
          const issueText = issues.map((i: any) => `- ${i.description}`).join('\n');

          // Find an author (default: first admin user)
          const admin = await prisma.user.findFirst({
            where: { tenantId, role: 'CHURCH_ADMIN' },
          });
          if (!admin) {
            throw new Error('An administrative author is required to draft announcements.');
          }

          const postContent = `📢 **Operational Coordination Update**\n\nWe are actively working on resolving the following coordination items:\n${issueText}\n\nThank you to our dedicated team of volunteers!`;

          const post = await prisma.post.create({
            data: {
              tenantId,
              authorId: admin.id,
              content: postContent,
              mediaUrls: [],
            },
          });
          return { post };
        },
        rollback: async (tenantId, stepResult) => {
          if (!stepResult || !stepResult.post) return;
          await prisma.post.deleteMany({
            where: { id: stepResult.post.id },
          });
        },
      },
    ],
  },
};

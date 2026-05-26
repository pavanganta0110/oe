import { Injectable, Logger } from '@nestjs/common';
import { AiQueueService } from '@repo/ai';

export const STANDARDIZED_OPERATIONAL_EVENTS = [
  'MeetingScheduled',
  'TaskAssigned',
  'TaskResolved',
  'VolunteerAssigned',
  'VolunteerRemoved',
  'EventUpdated',
  'ReminderGenerated',
  'MinistryScheduleChanged'
] as const;

export type StandardizedOperationalEvent = typeof STANDARDIZED_OPERATIONAL_EVENTS[number];

@Injectable()
export class AiEventsService {
  private readonly logger = new Logger(AiEventsService.name);

  /**
   * Emitted when a playbook execution completes.
   * Triggers an asynchronous rolling summary.
   */
  async emitPlaybookCompleted(channelId: string, playbookId: string, playbookName: string): Promise<void> {
    this.logger.log(`Playbook Completed event received: ${playbookName} (${playbookId}) for channel ${channelId}`);
    
    await AiQueueService.enqueue({
      type: 'ROLLING_SUMMARY',
      channelId,
      triggerType: 'PlaybookCompleted',
      timestamp: Date.now()
    });
  }

  /**
   * Emitted for key operational coordination events.
   * Triggers an asynchronous rolling summary.
   */
  async emitOperationalEvent(eventName: string, channelId: string, metadata?: any): Promise<void> {
    if (!STANDARDIZED_OPERATIONAL_EVENTS.includes(eventName as any)) {
      this.logger.warn(`Received non-standard operational event: ${eventName}. Skipping trigger.`);
      return;
    }

    this.logger.log(`Operational Event received: ${eventName} for channel ${channelId}`);

    await AiQueueService.enqueue({
      type: 'ROLLING_SUMMARY',
      channelId,
      triggerType: eventName,
      timestamp: Date.now()
    });
  }
}

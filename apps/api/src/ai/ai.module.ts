import { Module, OnModuleInit } from '@nestjs/common';
import { AiService } from './ai.service';
import { AiController } from './ai.controller';
import { PlaybooksController } from './playbooks.controller';
import { CopilotController } from './copilot.controller';
import { AiEventsService } from './ai-events.service';
import { AiQueueService } from '@repo/ai';

@Module({
  providers: [AiService, AiEventsService],
  controllers: [AiController, PlaybooksController, CopilotController],
  exports: [AiService, AiEventsService]
})
export class AiModule implements OnModuleInit {
  onModuleInit() {
    AiQueueService.startWorker();
  }
}


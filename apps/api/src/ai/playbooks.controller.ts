import { Controller, Post, Get, Param, Body } from '@nestjs/common';
import { PlaybookEngineService } from '@repo/ai';

@Controller('ai/playbooks')
export class PlaybooksController {
  
  @Post('draft')
  async draftPlaybook(
    @Body() body: { playbookId: string; channelId: string; tenantId: string; inputParams?: any }
  ) {
    return PlaybookEngineService.draft(
      body.playbookId,
      body.channelId,
      body.tenantId,
      body.inputParams || {}
    );
  }

  @Post('execute/:id')
  async executePlaybook(
    @Param('id') executionId: string,
    @Body() body: { userId: string }
  ) {
    return PlaybookEngineService.execute(executionId, body.userId);
  }

  @Post('rollback/:id')
  async rollbackPlaybook(
    @Param('id') executionId: string,
    @Body() body: { userId: string }
  ) {
    return PlaybookEngineService.rollback(executionId, body.userId);
  }

  @Get('executions/:channelId')
  async getExecutions(@Param('channelId') channelId: string) {
    return PlaybookEngineService.getExecutions(channelId);
  }
}

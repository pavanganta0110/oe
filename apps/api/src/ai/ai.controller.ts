import { Controller, Post, Body } from '@nestjs/common';
import { AiService } from './ai.service';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('command')
  async executeCommand(@Body() body: { query: string; tenantId: string }) {
    return this.aiService.processCommand(body.query, body.tenantId);
  }
}

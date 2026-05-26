import { Controller, Get, Post, Body, Param, Headers } from '@nestjs/common';
import { ChatService } from './chat.service';

@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get('channels')
  async getChannels(
    @Headers('x-tenant-id') tenantId: string,
    @Headers('x-user-id') userId: string
  ) {
    if (!tenantId || !userId) return [];
    return this.chatService.getChannels(tenantId, userId);
  }

  @Post('channels')
  async createChannel(
    @Headers('x-tenant-id') tenantId: string,
    @Body() body: { name: string; type: string }
  ) {
    return this.chatService.createChannel(tenantId, body.name, body.type);
  }

  @Get('channels/:channelId/messages')
  async getMessages(@Param('channelId') channelId: string) {
    return this.chatService.getMessages(channelId);
  }
}

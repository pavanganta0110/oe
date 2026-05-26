import { Controller, Get, Post, Query, Body } from '@nestjs/common';
import { CopilotRecommendationService } from '@repo/ai';

@Controller('ai/copilot')
export class CopilotController {
  
  @Get('recommendations')
  async getRecommendations(
    @Query('tenantId') tenantId: string,
    @Query('channelId') channelId?: string
  ) {
    if (!tenantId) {
      throw new Error('tenantId is required as a query parameter.');
    }
    return CopilotRecommendationService.generateRecommendations(tenantId, channelId);
  }

  @Post('dismiss')
  async dismissRecommendation(
    @Body() body: { tenantId: string; recommendationId: string }
  ) {
    if (!body.tenantId || !body.recommendationId) {
      throw new Error('tenantId and recommendationId are required in request body.');
    }
    await CopilotRecommendationService.dismissRecommendation(body.tenantId, body.recommendationId);
    return { success: true };
  }
}

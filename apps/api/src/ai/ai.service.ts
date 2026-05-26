import { Injectable, Logger } from '@nestjs/common';
import OpenAI from 'openai';
import { prisma } from '@repo/database';
import { PlaybookEngineService, CopilotRecommendationService } from '@repo/ai';
import { AI_TOOLS } from './tools/schema';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private openai: OpenAI;
  private prisma = prisma;

  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY || 'dummy_key', // Ensure this is set in production
    });
  }

  async processCommand(query: string, tenantId: string, userId: string = "system") {
    this.logger.log(`Processing AI command for tenant ${tenantId}: ${query}`);
    
    // RAG: Fetch recent community context
    const recentPosts = await this.prisma.post.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: { author: { select: { firstName: true, lastName: true } } }
    });

    const upcomingEvents = await this.prisma.event.findMany({
      where: { tenantId, startTime: { gte: new Date() } },
      orderBy: { startTime: 'asc' },
      take: 3
    });

    let context = `Current Context:\n`;
    if (recentPosts.length > 0) {
      context += `Recent Posts:\n${recentPosts.map((p: any) => `- [${p.author.firstName} ${p.author.lastName}]: ${p.content}`).join('\n')}\n\n`;
    }
    if (upcomingEvents.length > 0) {
      context += `Upcoming Events:\n${upcomingEvents.map((e: any) => `- ${e.title} at ${e.startTime}`).join('\n')}\n\n`;
    }

    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          { 
            role: 'system', 
            content: `You are the intelligent central operating system assistant for OneRoom OS, a church management platform. You are operating within tenant scope: ${tenantId}. Always be helpful, concise, and professional.\n\n${context}` 
          },
          { role: 'user', content: query }
        ],
        tools: AI_TOOLS,
        tool_choice: "auto",
      });

      const message = response.choices[0].message;

      // Handle function calling if the model decides to use a tool
      if (message.tool_calls && message.tool_calls.length > 0) {
        const toolCall = message.tool_calls[0] as any;
        this.logger.log(`AI chose action: ${toolCall.function.name}`);
        const params = JSON.parse(toolCall.function.arguments);

        // Find or create default channel for retrieval context
        const channel = await this.prisma.channel.findFirst({ where: { tenantId } });
        const channelId = channel?.id || 'default-channel';

        if (toolCall.function.name === 'draft_volunteer_playbook') {
          const draft = await PlaybookEngineService.draft('volunteer_coordination', channelId, tenantId, params);
          return {
            status: 'success',
            reply: `I have drafted the **Volunteer Coordination Playbook** (Draft ID: \`${draft.executionId}\`).\n\n**Proposed Steps:**\n` + 
                   draft.stepStates.map((s, idx) => `${idx + 1}. **${s.name}**\n   *Explanation:* ${s.explanation}`).join('\n') + 
                   `\n\n*This action is currently staged in DRAFT mode. Please execute the draft to apply assignments.*`,
            actions_taken: [{ action: toolCall.function.name, params, draft }]
          };
        }

        if (toolCall.function.name === 'draft_event_playbook') {
          const draft = await PlaybookEngineService.draft('event_preparation', channelId, tenantId, params);
          return {
            status: 'success',
            reply: `I have drafted the **Ministry Event Preparation Playbook** (Draft ID: \`${draft.executionId}\`).\n\n**Proposed Steps:**\n` + 
                   draft.stepStates.map((s, idx) => `${idx + 1}. **${s.name}**\n   *Explanation:* ${s.explanation}`).join('\n') + 
                   `\n\n*This action is currently staged in DRAFT mode. Please execute the draft to publish the event.*`,
            actions_taken: [{ action: toolCall.function.name, params, draft }]
          };
        }

        if (toolCall.function.name === 'draft_followup_playbook') {
          const draft = await PlaybookEngineService.draft('operational_followup', channelId, tenantId, params);
          return {
            status: 'success',
            reply: `I have drafted the **Operational Follow-Up Playbook** (Draft ID: \`${draft.executionId}\`).\n\n**Proposed Steps:**\n` + 
                   draft.stepStates.map((s, idx) => `${idx + 1}. **${s.name}**\n   *Explanation:* ${s.explanation}`).join('\n') + 
                   `\n\n*This action is currently staged in DRAFT mode. Please execute the draft to post updates.*`,
            actions_taken: [{ action: toolCall.function.name, params, draft }]
          };
        }

        if (toolCall.function.name === 'get_copilot_recommendations') {
          const recommendations = await CopilotRecommendationService.generateRecommendations(tenantId, channelId);
          let reply = `Here are your current **Proactive Operational Recommendations**:\n\n`;
          recommendations.forEach((rec, idx) => {
            const priorityBadge = rec.priority === 'HIGH' ? '🔴 HIGH' : rec.priority === 'MEDIUM' ? '🟡 MEDIUM' : '🟢 LOW';
            reply += `${idx + 1}. **[${rec.type}] ${rec.title}** (${priorityBadge})\n`;
            reply += `   *Description:* ${rec.description}\n`;
            if (rec.proposedAction) {
              reply += `   *Suggested Action:* Draft **${rec.proposedAction.actionLabel}** playbook (\`playbookId: ${rec.proposedAction.playbookId}\`)\n`;
            }
            reply += `\n`;
          });

          return {
            status: 'success',
            reply,
            actions_taken: [{ action: toolCall.function.name, params, recommendations }]
          };
        }

        await this.executeAiAction(toolCall.function.name, params, tenantId, userId);

        return {
          status: 'success',
          reply: `I have executed the action: ${toolCall.function.name}`,
          actions_taken: [{ action: toolCall.function.name, params }]
        };
      }

      return {
        status: 'success',
        reply: message.content || "I didn't quite catch that.",
        actions_taken: []
      };
    } catch (error) {
      this.logger.error('Error processing AI command:', error);
      return {
        status: 'error',
        reply: "I'm currently unable to connect to my AI core.",
        actions_taken: []
      };
    }
  }

  private async executeAiAction(actionName: string, params: any, tenantId: string, userId: string) {
    this.logger.log(`Executing AI Action ${actionName} with params:`, params);
    
    switch (actionName) {
      case 'create_post':
        // Note: For a real post, we need an author. If userId is 'system', we'd need a system user or use the requesting user.
        // Assuming we look up the requesting user or just hardcode for testing if none provided.
        const user = await this.prisma.user.findFirst({ where: { tenantId } });
        if (user) {
          await this.prisma.post.create({
            data: {
              tenantId,
              content: params.content,
              authorId: user.id
            }
          });
        }
        break;
      
      case 'create_event':
        await this.prisma.event.create({
          data: {
            tenantId,
            title: params.title,
            description: params.description,
            startTime: new Date(params.startTime),
            endTime: new Date(params.endTime),
            location: params.location,
          }
        });
        break;

      case 'delete_post':
        await this.prisma.post.delete({
          where: { id: params.postId, tenantId }
        });
        break;
        
      case 'create_ministry':
        await this.prisma.ministry.create({
          data: {
            tenantId,
            name: params.name,
            description: params.description
          }
        });
        break;

      case 'send_notification':
        // Simplistic implementation
        this.logger.log(`NOTIFICATION: ${params.message}`);
        break;

      default:
        this.logger.warn(`Unknown AI action: ${actionName}`);
    }
  }
}

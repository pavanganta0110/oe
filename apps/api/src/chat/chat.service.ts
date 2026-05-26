import { Injectable } from '@nestjs/common';
import { prisma } from '@repo/database';
import { AiQueueService, AiCacheService, ScoringEngine } from '@repo/ai';

@Injectable()
export class ChatService {
  private prisma = prisma;
  private scoringEngine = new ScoringEngine(this.prisma);

  async getChannels(tenantId: string, userId: string) {
    return this.prisma.channel.findMany({
      where: { tenantId },
      include: {
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1
        }
      }
    });
  }

  async getMessages(channelId: string) {
    return this.prisma.message.findMany({
      where: { channelId },
      include: {
        author: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } }
      },
      orderBy: { createdAt: 'asc' }
    });
  }

  async createMessage(tenantId: string, channelId: string, authorId: string, content: string) {
    const message = await this.prisma.message.create({
      data: {
        channelId,
        authorId,
        content
      },
      include: {
        author: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } }
      }
    });

    // 🚀 Out-of-band queue-driven trigger execution
    setImmediate(async () => {
      try {
        await this.runMessageTriggers(tenantId, channelId, authorId, content);
      } catch (err) {
        console.error('[ChatService] Out-of-band triggers failed:', err);
      }
    });

    return message;
  }

  async createChannel(tenantId: string, name: string, type: string) {
    return this.prisma.channel.create({
      data: {
        tenantId,
        name,
        type // DIRECT, GROUP, MINISTRY
      }
    });
  }

  /**
   * Evaluates rolling summary triggers asynchronously without blocking the message flow.
   */
  private async runMessageTriggers(
    tenantId: string,
    channelId: string,
    authorId: string,
    content: string
  ): Promise<void> {
    // 1️⃣ Priority 1: Every 75 messages trigger
    const countKey = `channel:${channelId}:msg_count`;
    const cachedCount = await AiCacheService.get<number>(countKey);
    const currentCount = cachedCount !== null ? cachedCount : 0;
    const newCount = currentCount + 1;
    await AiCacheService.set(countKey, newCount, 86400); // 1-day expiration

    if (newCount >= 75) {
      await AiQueueService.enqueue({
        type: 'ROLLING_SUMMARY',
        channelId,
        triggerType: 'MESSAGE_COUNT_75',
      });
      await AiCacheService.set(countKey, 0, 86400); // reset
      return; // Stop here as we already triggered
    }

    // 2️⃣ Priority 3: Major Ministry Announcement tag trigger
    if (content.includes('#announcement') || content.includes('@announcement')) {
      await AiQueueService.enqueue({
        type: 'ROLLING_SUMMARY',
        channelId,
        triggerType: 'ANNOUNCEMENT',
      });
      return;
    }

    // 3️⃣ Priority 4: High-engagement discussions & operational heuristics
    // Fetch recent 10 messages of the channel to compute lightweight heuristics
    const recentMessages = await this.prisma.message.findMany({
      where: { channelId },
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: { authorId: true, content: true, createdAt: true },
    });

    if (recentMessages.length === 0) return;

    // Heuristic A: Message count spike within short window (e.g. >= 7 messages in last 1 minute)
    const oneMinuteAgo = new Date(Date.now() - 60000);
    const spikeCount = recentMessages.filter((m: any) => m.createdAt >= oneMinuteAgo).length;
    const isSpike = spikeCount >= 7;

    // Heuristic B: Multiple unique participants (>= 3 unique authors in last 10 messages)
    const uniqueAuthors = new Set(recentMessages.map((m: any) => m.authorId));
    const isMultiParticipant = uniqueAuthors.size >= 3;

    // Heuristic C: Repeated volunteer mentions (@name) in last 5 messages
    const recent5 = recentMessages.slice(0, 5);
    const volunteerMentionsCount = recent5.filter((m: any) =>
      /@([a-zA-Z0-9_]+)/.test(m.content)
    ).length;
    const isVolunteerHigh = volunteerMentionsCount >= 2;

    // Heuristic D: Repeated ministry/dept keywords in last 5 messages
    const ministryKeywords = /\b(ministry|dept|department|kids|youth|worship|volunteer|choir|pastor)\b/i;
    const ministryMentionsCount = recent5.filter((m: any) =>
      ministryKeywords.test(m.content)
    ).length;
    const isMinistryHigh = ministryMentionsCount >= 2;

    // Heuristic E: EngagementScore > 0.7 from ScoringEngine (simulate a node representation)
    const tempNode = {
      createdAt: new Date(),
      updatedAt: new Date(),
      importanceScore: content.length > 100 ? 0.6 : 0.3,
      engagementScore: isSpike ? 0.8 : isMultiParticipant ? 0.7 : 0.3,
    };
    const engagementScore = this.scoringEngine.computeScore(tempNode);
    const isHighEngagementScore = engagementScore > 0.7;

    if (
      isSpike ||
      isMultiParticipant ||
      isVolunteerHigh ||
      isMinistryHigh ||
      isHighEngagementScore
    ) {
      // Cool-down key to prevent trigger storms (5-minute cool-down)
      const cooldownKey = `channel:${channelId}:cooldown:engagement`;
      const hasCooldown = await AiCacheService.exists(cooldownKey);
      if (!hasCooldown) {
        await AiQueueService.enqueue({
          type: 'ROLLING_SUMMARY',
          channelId,
          triggerType: 'HIGH_ENGAGEMENT',
        });
        await AiCacheService.set(cooldownKey, true, 300);
      }
    }
  }
}

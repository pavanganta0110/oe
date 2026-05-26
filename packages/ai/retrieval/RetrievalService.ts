import { PrismaClient, prisma } from "@repo/database";
import { ScoringEngine } from "../memory/ScoringEngine";
import AiCacheService from "../cache/AiCacheService";
import { RBACPolicyEngine } from "../routing/RBACPolicyEngine";

/**
 * RetrievalService orchestrates the retrieval pipeline respecting the
 * cache‑first and summary‑first rules.
 *
 * Pipeline order (high‑level):
 *   1️⃣ Channel summary
 *   2️⃣ ROLLING_SUMMARY MemoryNodes (latest rolling summary)
 *   3️⃣ COMPRESSION MemoryNodes (compressed organizational summaries)
 *   4️⃣ Important MemoryNode records (ranked via ScoringEngine, filtered for >= 0.7)
 *   5️⃣ Raw content fallback (lowest priority, fetched only as a last resort)
 *
 * The service never returns raw content before summaries unless `forceRaw`
 * is explicitly requested. It short-circuits immediately upon a higher-priority hit.
 */
export class RetrievalService {
  private prisma: PrismaClient;
  private scoringEngine: ScoringEngine;

  constructor(prismaClient?: PrismaClient) {
    this.prisma = prismaClient ?? prisma;
    this.scoringEngine = new ScoringEngine(this.prisma);
  }

  /**
   * Public entry point – returns an ordered list of results according to the
   * pipeline rules.
   * @param channelId The channel whose memory we are retrieving.
   * @param query Optional search query; if omitted we perform a generic retrieval.
   * @param forceRaw If true, bypass the summary‑first rule (used for debugging).
   * @param userContext Optional user security context for RBAC evaluation.
   */
  async retrieve(channelId: string, query?: string, forceRaw: boolean = false, userContext?: any) {
    if (userContext) {
      const scopeCheck = RBACPolicyEngine.evaluateAiQueryScope(userContext, query || "");
      if (!scopeCheck.allowed) {
        return {
          channelSummary: null,
          rollingSummaries: [],
          compressed: [],
          important: [],
          semantic: [],
          raw: [],
          source: "BLOCKED_BY_POLICY",
          securityError: scopeCheck.details,
          securityCode: scopeCheck.code,
        };
      }
    }

    const cacheKey = `retrieval:${channelId}:${query ?? "_"}`;
    const cached = await AiCacheService.get<any>(cacheKey);
    if (cached) return cached;

    // 1️⃣ Channel summary (metadata)
    const channelSummary = await this.getChannelSummary(channelId);


    // If forceRaw is explicitly requested, bypass the summary hierarchy and query raw messages directly
    if (forceRaw) {
      const raw = await this.getRawMemory(channelId);
      const result = {
        channelSummary,
        rollingSummaries: [],
        compressed: [],
        important: [],
        semantic: [],
        raw,
        source: "FORCE_RAW",
      };
      await AiCacheService.set(cacheKey, result, 300);
      return result;
    }

    // 2️⃣ Try ROLLING_SUMMARY MemoryNodes – latest rolling summary for the channel
    const rollingSummaries = await this.prisma.memoryNode.findMany({
      where: {
        scopeType: "CHANNEL",
        scopeId: channelId,
        memoryType: "ROLLING_SUMMARY",
      },
      orderBy: { createdAt: "desc" },
      take: 1,
    });

    if (rollingSummaries.length > 0) {
      const result = {
        channelSummary,
        rollingSummaries,
        compressed: [],
        important: [],
        semantic: [],
        raw: [],
        source: "ROLLING_SUMMARY",
      };
      await AiCacheService.set(cacheKey, result, 300);
      return result;
    }

    // 3️⃣ Try COMPRESSION MemoryNodes
    const compressed = await this.getCompressedMemory(channelId);
    if (compressed.length > 0) {
      const result = {
        channelSummary,
        rollingSummaries: [],
        compressed,
        important: [],
        semantic: [],
        raw: [],
        source: "COMPRESSION",
      };
      await AiCacheService.set(cacheKey, result, 300);
      return result;
    }

    // 4️⃣ Try Important Operational Memory – rank and filter for score >= 0.7
    const important = await this.getImportantMemory(channelId);
    const rankedImportant = await this.rankImportantMemory(important);
    const filteredImportant = rankedImportant.filter(
      (node) => node.importanceScore >= 0.7
    );

    if (filteredImportant.length > 0) {
      const result = {
        channelSummary,
        rollingSummaries: [],
        compressed: [],
        important: filteredImportant,
        semantic: [],
        raw: [],
        source: "IMPORTANT",
      };
      await AiCacheService.set(cacheKey, result, 300);
      return result;
    }

    // 5️⃣ Raw fallback – treated as an absolute last resort
    const raw = await this.getRawMemory(channelId);
    const result = {
      channelSummary,
      rollingSummaries: [],
      compressed: [],
      important: [],
      semantic: [],
      raw,
      source: "RAW",
    };
    await AiCacheService.set(cacheKey, result, 300);
    return result;
  }

  /** Placeholder: fetch a computed summary for the channel. */
  private async getChannelSummary(channelId: string) {
    return this.prisma.channel.findUnique({
      where: { id: channelId },
      select: { id: true, name: true, type: true },
    });
  }

  /** Fetch compressed MemoryNode entries (where memoryType === "COMPRESSION"). */
  private async getCompressedMemory(channelId: string) {
    return this.prisma.memoryNode.findMany({
      where: {
        scopeType: "CHANNEL",
        scopeId: channelId,
        memoryType: "COMPRESSION",
      },
      select: { id: true, content: true, metadata: true },
    });
  }

  /** Fetch important MemoryNode entries (memoryType === "IMPORTANT"). */
  private async getImportantMemory(channelId: string) {
    return this.prisma.memoryNode.findMany({
      where: {
        scopeType: "CHANNEL",
        scopeId: channelId,
        memoryType: "IMPORTANT",
      },
    });
  }

  /** Rank important nodes using the ScoringEngine. */
  private async rankImportantMemory(nodes: any[]) {
    const scored = nodes.map((node) => ({
      node,
      score: this.scoringEngine.computeScore(node),
    }));
    // Descending order – highest score first
    scored.sort((a, b) => b.score - a.score);
    return scored.map((s) => s.node);
  }

  /** Raw message fallback – fetch recent messages from the channel. */
  private async getRawMemory(channelId: string) {
    return this.prisma.message.findMany({
      where: { channelId },
      orderBy: { createdAt: "desc" },
      take: 50,
      select: { id: true, content: true, authorId: true, createdAt: true },
    });
  }
}

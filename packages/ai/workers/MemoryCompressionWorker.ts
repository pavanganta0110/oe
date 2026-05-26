import { PrismaClient, prisma, Prisma } from "@repo/database";
import { v4 as uuidv4 } from "uuid";

/**
 * MemoryCompressionWorker
 * -----------------------
 * Takes raw messages from a channel, extracts operationally relevant information
 * and stores a structured compressed MemoryNode.
 *
 * The compression logic is intentionally lightweight – it uses simple regex
 * heuristics to populate the required payload fields. This keeps the worker
 * deterministic, inexpensive and easy to tune. Future improvements can replace
 * the heuristics with LLM‑based summarisation without changing the surrounding
 * architecture.
 *
 * Required payload structure (stored in `MemoryNode.content`):
 * {
 *   "summary": string,
 *   "decisions": string[],
 *   "actionItems": string[],
 *   "volunteersMentioned": string[],
 *   "ministriesMentioned": string[],
 *   "importantContext": string[],
 *   "followUps": string[],
 *   "unresolvedIssues": string[],
 *   "confidenceScore": number
 * }
 */
export class MemoryCompressionWorker {
  private prisma: PrismaClient;

  constructor(prismaClient?: PrismaClient) {
    this.prisma = prismaClient ?? prisma;
  }

  /**
   * Run compression for a specific channel.
   * @param channelId The channel to compress.
   */
  async run(channelId: string): Promise<Prisma.MemoryNodeModel> {
    // 1️⃣ Fetch recent raw messages (limit configurable).
    const rawMessages = await this.prisma.message.findMany({
      where: { channelId },
      orderBy: { createdAt: "desc" },
      take: 200, // enough context for compression
      select: { content: true, authorId: true, createdAt: true },
    });

    // 2️⃣ Build the structured payload using lightweight heuristics.
    const payload = this.buildPayload(rawMessages);

    // 3️⃣ Persist the compressed MemoryNode.
    const compressedNode = await this.prisma.memoryNode.create({
      data: {
        id: uuidv4(),
        tenantId: "default", // TODO: replace with actual tenant context
        scopeType: "CHANNEL",
        scopeId: channelId,
        memoryType: "COMPRESSION",
        content: payload,
        // importanceScore will be computed later by ScoringEngine; set baseline.
        importanceScore: 0,
        engagementScore: 0,
      },
    });

    return compressedNode;
  }

  /**
   * Transform raw messages into the required structured payload.
   */
  private buildPayload(messages: { content: string; authorId: string; createdAt: Date }[]) {
    const allText = messages.map((m) => m.content).join(" ");

    // Simple summary – first 200 characters of concatenated text.
    const summary = allText.slice(0, 200) + (allText.length > 200 ? "..." : "");

    // Heuristic extraction helpers.
    const extractMatches = (regex: RegExp) =>
      messages
        .filter((m) => regex.test(m.content))
        .map((m) => m.content.trim())
        .filter((v, i, arr) => arr.indexOf(v) === i); // unique

    const decisions = extractMatches(/\b(decided|approved|confirm(ed)?|resolved)\b/i);
    const actionItems = extractMatches(/\b(action\s*item|to\s*do|task|todo)\b/i);
    const volunteersMentioned = extractMatches(/@([a-zA-Z0-9_]+)/i).map((c) => c.replace(/^@/, ""));
    const ministriesMentioned = extractMatches(/\b(ministry|dept|department)\s+([A-Za-z]+)\b/i).map((c) => {
      const match = /\b(ministry|dept|department)\s+([A-Za-z]+)/i.exec(c);
      return match ? match[2] : c;
    });
    const importantContext = extractMatches(/\b(important|critical|high\s*priority)\b/i);
    const followUps = extractMatches(/\bfollow\s*up\b/i);
    const unresolvedIssues = extractMatches(/\b(issue|problem|bug|blocking)\b/i);

    const confidenceScore = 0.9; // static placeholder – can be refined later.

    return {
      summary,
      decisions,
      actionItems,
      volunteersMentioned,
      ministriesMentioned,
      importantContext,
      followUps,
      unresolvedIssues,
      confidenceScore,
    } as Prisma.InputJsonObject;
  }
}

export default new MemoryCompressionWorker();

import { PrismaClient, prisma, Prisma } from "@repo/database";
import { v4 as uuidv4 } from "uuid";

/**
 * RollingSummaryWorker
 * ---------------------
 * Generates operational rolling summaries for a channel. The summary is stored
 * as a `MemoryNode` with `memoryType` set to "ROLLING_SUMMARY". The payload is a
 * structured JSON object designed for quick retrieval and reasoning.
 */
export class RollingSummaryWorker {
  private prisma: PrismaClient;

  constructor(prismaClient?: PrismaClient) {
    this.prisma = prismaClient ?? prisma;
  }

  /** Run summary generation for a specific channel. */
  async run(channelId: string): Promise<Prisma.MemoryNodeModel> {
    // 1️⃣ Fetch the most recent 75 messages (or fewer if not enough).
    const messages = await this.prisma.message.findMany({
      where: { channelId },
      orderBy: { createdAt: "desc" },
      take: 75,
      select: { content: true, authorId: true, createdAt: true },
    });

    const payload = this.buildPayload(messages);

    // 2️⃣ Persist the rolling summary as a MemoryNode.
    const summaryNode = await this.prisma.memoryNode.create({
      data: {
        id: uuidv4(),
        tenantId: "default", // TODO: replace with actual tenant context
        scopeType: "CHANNEL",
        scopeId: channelId,
        memoryType: "ROLLING_SUMMARY",
        content: payload,
        importanceScore: 0,
        engagementScore: 0,
      },
    });

    return summaryNode;
  }

  /** Build the structured rolling summary payload. */
  private buildPayload(messages: { content: string; authorId: string; createdAt: Date }[]) {
    const allText = messages.map((m) => m.content).join(" ");
    const summary = allText.slice(0, 200) + (allText.length > 200 ? "..." : "");

    const extract = (regex: RegExp) =>
      messages
        .filter((m) => regex.test(m.content))
        .map((m) => m.content.trim())
        .filter((v, i, arr) => arr.indexOf(v) === i);

    const activeTasks = extract(/\b(task|todo|action\s*item|to\s*do)\b/i);
    const decisions = extract(/\b(decided|approved|confirm(ed)?|resolved)\b/i);
    const unresolvedIssues = extract(/\b(issue|problem|bug|blocking)\b/i);
    const followUps = extract(/\bfollow\s*up\b/i);
    const volunteersMentioned = extract(/@([a-zA-Z0-9_]+)/i).map((c) => c.replace(/^@/, ""));
    const ministriesMentioned = extract(/\b(ministry|dept|department)\s+([A-Za-z]+)\b/i).map((c) => {
      const m = /\b(ministry|dept|department)\s+([A-Za-z]+)/i.exec(c);
      return m ? m[2] : c;
    });
    const announcements = extract(/\bannouncement|announce\b/i);
    const importantContext = extract(/\b(important|critical|high\s*priority)\b/i);
    const discussionHighlights = extract(/\b(highlight|note|summary)\b/i);

    const confidenceScore = 0.9; // placeholder

    return {
      summary,
      activeTasks,
      decisions,
      unresolvedIssues,
      followUps,
      volunteersMentioned,
      ministriesMentioned,
      announcements,
      importantContext,
      discussionHighlights,
      confidenceScore,
    } as Prisma.InputJsonObject;
  }
}

export default new RollingSummaryWorker();

import { PrismaClient, prisma } from "@repo/database";

/**
 * Simple deterministic scoring engine for MemoryNode records.
 *
 * It combines persisted scores (importanceScore, engagementScore) with
 * dynamically computed scores (freshnessScore, retrievalFrequency).
 * The weighting can be tuned later via configuration.
 */
export class ScoringEngine {
  private prisma: PrismaClient;
  // static weighting – can be externalised later
  private weights = {
    importanceScore: 0.4,
    engagementScore: 0.3,
    freshnessScore: 0.2,
    retrievalFrequency: 0.1,
  };

  constructor(prismaClient?: PrismaClient) {
    this.prisma = prismaClient ?? prisma;
  }

  /**
   * Compute a total score for a MemoryNode.
   * @param node The MemoryNode record from the DB.
   * @returns totalScore between 0 and 1.
   */
  computeScore(node: any): number {
    const now = Date.now();
    const created = new Date(node.createdAt).getTime();
    const updated = new Date(node.updatedAt).getTime();

    // freshness: newer nodes are fresher (0‑1)
    const ageMs = now - created;
    const freshnessScore = 1 - Math.min(ageMs / (30 * 24 * 60 * 60 * 1000), 1); // 30‑day decay

    // retrieval frequency – placeholder (could be hit counter) – default 0.5
    const retrievalFrequency = node.retrievalFrequency ?? 0.5;

    const totalScore =
      this.weights.importanceScore * (node.importanceScore ?? 0) +
      this.weights.engagementScore * (node.engagementScore ?? 0) +
      this.weights.freshnessScore * freshnessScore +
      this.weights.retrievalFrequency * retrievalFrequency;

    return Math.max(0, Math.min(1, totalScore));
  }

  /**
   * Update dynamic scores for a given MemoryNode id.
   * Persists only the persisted fields; dynamic scores stay in‑memory.
   */
  async updateDynamicScores(nodeId: string): Promise<void> {
    const node = await this.prisma.memoryNode.findUnique({ where: { id: nodeId } });
    if (!node) return;
    // Example: could increment a retrieval frequency counter in a separate table.
    // For now we leave it as a no‑op placeholder.
  }
}

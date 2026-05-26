import { prisma } from "@repo/database";
import { RetrievalService } from "../retrieval/RetrievalService";
import { AiQueueService } from "../workers";
import AiCacheService from "../cache/AiCacheService";
import { v4 as uuidv4 } from "uuid";

async function main() {
  console.log("🏁 Starting Operational Memory & Retrieval Pipeline Verification...");

  const channelId = `test-channel-${uuidv4()}`;
  const tenantId = `test-tenant-${uuidv4()}`;

  // 1️⃣ Setup Mock Data
  console.log("\n1. Creating Mock Database Setup...");
  await prisma.tenant.create({
    data: {
      id: tenantId,
      name: "Test Tenant",
      subdomain: `test-${uuidv4().slice(0, 8)}`,
    },
  });

  await prisma.channel.create({
    data: {
      id: channelId,
      tenantId: tenantId,
      name: "Ministry Coordination",
      type: "MINISTRY",
    },
  });

  // Create some mock messages
  await prisma.message.createMany({
    data: [
      {
        id: `msg-1-${uuidv4()}`,
        channelId,
        authorId: `author-${uuidv4()}`,
        content: "Let's schedule a worship team meeting for next Tuesday.",
      },
      {
        id: `msg-2-${uuidv4()}`,
        channelId,
        authorId: `author-${uuidv4()}`,
        content: "Great idea! I'll assign the volunteer schedule.",
      },
    ],
  });

  const retrievalService = new RetrievalService();

  // 2️⃣ Verify Level 5 fallback: Raw Messages (No summaries exist yet)
  console.log("\n2. Verifying Level 5 (Raw Messages) Fallback...");
  let results = await retrievalService.retrieve(channelId);
  console.log(`- Source: ${results.source}`);
  console.log(`- Raw messages returned: ${results.raw.length}`);
  if (results.source !== "RAW") {
    throw new Error(`Expected fallback to RAW, but got ${results.source}`);
  }

  // 3️⃣ Verify Level 4: Important memory filtering (Score >= 0.7)
  console.log("\n3. Creating and Verifying Level 4 (Important Memory)...");
  await prisma.memoryNode.create({
    data: {
      id: uuidv4(),
      tenantId,
      scopeType: "CHANNEL",
      scopeId: channelId,
      memoryType: "IMPORTANT",
      content: { summary: "Important coordination event logged" },
      importanceScore: 0.8,
      engagementScore: 0.6,
    },
  });

  // Invalidate cache first to query database
  await AiCacheService.invalidateByPattern(`retrieval:${channelId}:*`);

  results = await retrievalService.retrieve(channelId);
  console.log(`- Source: ${results.source}`);
  console.log(`- Important memories returned: ${results.important.length}`);
  if (results.source !== "IMPORTANT") {
    throw new Error(`Expected tier IMPORTANT, but got ${results.source}`);
  }

  // 4️⃣ Verify Level 3: Compressed memory
  console.log("\n4. Creating and Verifying Level 3 (Compression Memory)...");
  await prisma.memoryNode.create({
    data: {
      id: uuidv4(),
      tenantId,
      scopeType: "CHANNEL",
      scopeId: channelId,
      memoryType: "COMPRESSION",
      content: { summary: "Weekly ministry operational context compressed" },
      importanceScore: 0.5,
      engagementScore: 0.5,
    },
  });

  await AiCacheService.invalidateByPattern(`retrieval:${channelId}:*`);

  results = await retrievalService.retrieve(channelId);
  console.log(`- Source: ${results.source}`);
  console.log(`- Compressed memories returned: ${results.compressed.length}`);
  if (results.source !== "COMPRESSION") {
    throw new Error(`Expected tier COMPRESSION, but got ${results.source}`);
  }

  // 5️⃣ Verify Level 2: Rolling summary memory
  console.log("\n5. Creating and Verifying Level 2 (Rolling Summary Memory)...");
  await prisma.memoryNode.create({
    data: {
      id: uuidv4(),
      tenantId,
      scopeType: "CHANNEL",
      scopeId: channelId,
      memoryType: "ROLLING_SUMMARY",
      content: { summary: "Active rolling summary for Coordination channel" },
      importanceScore: 0.9,
      engagementScore: 0.9,
    },
  });

  await AiCacheService.invalidateByPattern(`retrieval:${channelId}:*`);

  results = await retrievalService.retrieve(channelId);
  console.log(`- Source: ${results.source}`);
  console.log(`- Rolling summaries returned: ${results.rollingSummaries.length}`);
  if (results.source !== "ROLLING_SUMMARY") {
    throw new Error(`Expected tier ROLLING_SUMMARY, but got ${results.source}`);
  }

  // 6️⃣ Verify Cache Invalidation & Queue Worker Triggering
  console.log("\n6. Simulating Asynchronous Queue-driven Trigger...");
  
  // Prime cache with a dummy result
  const cacheKey = `retrieval:${channelId}:_`;
  await AiCacheService.set(cacheKey, { mockedCache: true }, 300);
  
  console.log("- Checking cached existance...");
  let hasCache = await AiCacheService.exists(cacheKey);
  console.log(`  Cache exists? ${hasCache}`);

  // Enqueue rolling summary job
  console.log("- Enqueuing ROLLING_SUMMARY job...");
  await AiQueueService.enqueue({
    type: "ROLLING_SUMMARY",
    channelId,
    triggerType: "INTEGRATION_TEST"
  });

  // Since we are running in fallback mode or background worker is offline,
  // the enqueue method automatically executes fallback within 100ms.
  // Wait 300ms for execution to finish.
  await new Promise((resolve) => setTimeout(resolve, 300));

  console.log("- Checking cache after asynchronous trigger execution...");
  hasCache = await AiCacheService.exists(cacheKey);
  console.log(`  Cache exists? ${hasCache} (Expected: false, due to targeted invalidation)`);
  if (hasCache) {
    throw new Error("Expected cache to be invalidated, but it was not!");
  }

  console.log("\n🎉 ALL pipeline levels, prioritization, and invalidation rules successfully validated!");
}

main()
  .catch((e) => {
    console.error("❌ Integration test failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    // Clean up connections if possible
    await prisma.$disconnect();
    process.exit(0);
  });

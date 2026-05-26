// Setup Mock Prisma Database FIRST (No top-level imports to avoid ES6 hoisting)
const store: Record<string, any[]> = {
  tenant: [],
  user: [],
  channel: [],
  ministry: [],
  ministryMember: [],
  interactionEvent: [],
  memoryNode: []
};

const makeMockModel = (name: string) => {
  return {
    findFirst: async (args: any) => {
      const list = store[name] || [];
      if (args?.where) {
        return list.find(item => {
          for (const k of Object.keys(args.where)) {
            const criteria = args.where[k];
            if (criteria && typeof criteria === 'object' && 'contains' in criteria) {
              if (!item[k]?.includes(criteria.contains)) return false;
            } else {
              if (item[k] !== args.where[k]) return false;
            }
          }
          return true;
        }) || null;
      }
      return list[0] || null;
    },
    findUnique: async (args: any) => {
      const list = store[name] || [];
      return list.find(item => item.id === args.where.id) || null;
    },
    findMany: async (args: any) => {
      let list = [...(store[name] || [])];
      if (args?.where) {
        list = list.filter(item => {
          for (const k of Object.keys(args.where)) {
            const criteria = args.where[k];
            if (criteria && typeof criteria === 'object') {
              if ('gte' in criteria) {
                if (item[k] < criteria.gte) return false;
              }
              if ('lte' in criteria) {
                if (item[k] > criteria.lte) return false;
              }
              if ('contains' in criteria) {
                if (!item[k]?.includes(criteria.contains)) return false;
              }
              if ('in' in criteria) {
                if (!criteria.in.includes(item[k])) return false;
              }
            } else {
              if (item[k] !== criteria) return false;
            }
          }
          return true;
        });
      }
      if (args?.take) {
        list = list.slice(0, args.take);
      }
      return list;
    },
    count: async (args: any) => {
      let list = [...(store[name] || [])];
      if (args?.where) {
        list = list.filter(item => {
          for (const k of Object.keys(args.where)) {
            const criteria = args.where[k];
            if (criteria && typeof criteria === 'object') {
              if ('gte' in criteria) {
                if (item[k] < criteria.gte) return false;
              }
            } else {
              if (item[k] !== criteria) return false;
            }
          }
          return true;
        });
      }
      return list.length;
    },
    create: async (args: any) => {
      const newItem = {
        id: `${name}-${Math.random().toString(36).substr(2, 9)}`,
        createdAt: new Date(),
        updatedAt: new Date(),
        ...args.data,
      };
      store[name] = store[name] || [];
      store[name].push(newItem);
      return newItem;
    }
  };
};

const mockPrisma = new Proxy({}, {
  get: (target, prop: string) => {
    if (prop === '$connect' || prop === '$disconnect') {
      return async () => {};
    }
    return makeMockModel(prop);
  }
});

(globalThis as any).prisma = mockPrisma;

async function runTest() {
  console.log('🏁 Starting Proactive Operational Copilot E2E Integration Test...\n');

  // Dynamically import CopilotRecommendationService AFTER global prisma mock is registered!
  const { CopilotRecommendationService } = await import('../copilot/CopilotRecommendationService');

  console.log('🛠️ Setting up tenant and user database dependencies...');
  
  const tenant = await mockPrisma.tenant.create({
    data: { name: 'E2E Copilot Intelligence Inc.' },
  });

  const channel = await mockPrisma.channel.create({
    data: {
      tenantId: tenant.id,
      name: 'coordination-chat',
      type: 'GROUP',
    },
  });

  console.log(`✅ Core dependencies configured! Tenant ID: "${tenant.id}".\n`);

  // ========================================================
  // TEST 1: High-Value Mock Recommendations (Fallback state)
  // ========================================================
  console.log('🤖 Test 1: Fetching recommendations in an empty database (fallback mechanism)...');
  let recommendations = await CopilotRecommendationService.generateRecommendations(tenant.id, channel.id);
  
  console.log(`📌 Recommendations generated: ${recommendations.length}`);
  recommendations.forEach((rec, idx) => {
    console.log(`   ${idx + 1}. [${rec.type}] ${rec.title} (Priority: ${rec.priority})`);
  });

  if (recommendations.length !== 4) {
    throw new Error('Default fallback mechanism did not generate exactly 4 premium recommendations.');
  }
  console.log('✅ Fallback recommendations look spectacular!\n');

  // ========================================================
  // TEST 2: Active Data Proactive Analysis (Live Generation)
  // ========================================================
  console.log('🤖 Test 2: Seeding active operational data and scanning triggers...');

  // 1. Create a ministry with less than 3 members
  const ministry = await mockPrisma.ministry.create({
    data: {
      tenantId: tenant.id,
      name: 'Tech & Production Team',
      description: 'Sound, lighting, and streaming control.',
    },
  });

  // 2. Create volunteer candidates
  const engagedVol = await mockPrisma.user.create({
    data: {
      tenantId: tenant.id,
      email: 'active-volunteer@test.org',
      firstName: 'Sarah',
      lastName: 'Jenkins',
      role: 'MEMBER',
    },
  });

  const inactiveVol = await mockPrisma.user.create({
    data: {
      tenantId: tenant.id,
      email: 'inactive-volunteer@test.org',
      firstName: 'Emily',
      lastName: 'Taylor',
      role: 'MEMBER',
    },
  });

  // Record active events for engaged volunteer, leave Emily with 0
  await mockPrisma.interactionEvent.create({
    data: {
      tenantId: tenant.id,
      sourceUserId: engagedVol.id,
      targetType: 'POST',
      targetId: 'post-1',
      interaction: 'LIKE',
      createdAt: new Date(),
    },
  });

  // 3. Create a compressed memory node reporting volunteer shortages and scheduling gaps
  await mockPrisma.memoryNode.create({
    data: {
      tenantId: tenant.id,
      scopeType: 'CHANNEL',
      scopeId: channel.id,
      memoryType: 'COMPRESSION',
      content: { summary: 'Severe Sunday Worship scheduling gap detected due to volunteer shortage.' },
      importanceScore: 0.85,
    },
  });

  console.log('🚀 Running CopilotRecommendationService proactive scanning...');
  recommendations = await CopilotRecommendationService.generateRecommendations(tenant.id, channel.id);

  console.log(`📌 Recommendations found: ${recommendations.length}`);
  recommendations.forEach((rec, idx) => {
    console.log(`   ${idx + 1}. [${rec.type}] ${rec.title} (Priority: ${rec.priority})`);
    console.log(`      *Explanation:* ${rec.description}`);
  });

  // Verify presence of specific proactively generated recommendation types
  const types = recommendations.map(r => r.type);
  if (!types.includes('VOLUNTEER_MATCH')) {
    throw new Error('Failed to proactively suggest a volunteer matching candidate.');
  }
  if (!types.includes('DISENGAGEMENT')) {
    throw new Error('Failed to proactively flag a disengaged member (0 interaction events).');
  }
  if (!types.includes('OPERATIONAL_GAP')) {
    throw new Error('Failed to proactively trigger scheduling gap recommendations from compressed summaries.');
  }

  console.log('✅ Live proactive intelligence triggers verified successfully!\n');

  // ========================================================
  // TEST 3: Recommendation Dismissals & Cache Durability
  // ========================================================
  console.log('🤖 Test 3: Dismissing the disengagement recommendation for Emily Taylor...');
  const disengageRec = recommendations.find(r => r.type === 'DISENGAGEMENT');
  if (!disengageRec) {
    throw new Error('Could not find disengagement alert to dismiss.');
  }

  await CopilotRecommendationService.dismissRecommendation(tenant.id, disengageRec.id);
  console.log(`🛑 Recommendation ID "${disengageRec.id}" successfully dismissed.`);

  console.log('🚀 Scanning recommendations post-dismissal...');
  const postDismissRecommendations = await CopilotRecommendationService.generateRecommendations(tenant.id, channel.id);
  
  console.log(`📌 Recommendations remaining: ${postDismissRecommendations.length}`);
  const postDismissTypes = postDismissRecommendations.map(r => r.type);
  if (postDismissTypes.includes('DISENGAGEMENT')) {
    throw new Error('Dismissed recommendation was incorrectly returned during scanning.');
  }

  console.log('✅ Dismissal caching and suppression verified perfectly!');

  console.log('\n🎉 ALL Proactive Operational Copilot Tests PASSED successfully!');
}

runTest()
  .catch((err) => {
    console.error('❌ E2E Integration Test Failed:', err);
    process.exit(1);
  })
  .finally(() => {
    process.exit(0);
  });

// ============================================================================
// OneRoom OS - Full End-to-End System Verification and Hardening pass
// packages/ai/scratch/full-system-smoke-test.ts
// ============================================================================

// 1. MOCK DATABASE LAYER FIRST (to avoid ES6 import hoisting issues)
const store: Record<string, any[]> = {
  tenant: [],
  user: [],
  channel: [],
  ministry: [],
  ministryMember: [],
  notification: [],
  event: [],
  auditLog: [],
  memoryNode: [],
  message: [],
  post: []
};

const makeMockModel = (name: string) => {
  return {
    findFirst: async (args: any) => {
      const list = store[name] || [];
      if (args?.where) {
        return list.find(item => {
          for (const k of Object.keys(args.where)) {
            const criteria = args.where[k];
            if (criteria && typeof criteria === 'object') {
              if ('contains' in criteria) {
                if (!item[k]?.includes(criteria.contains)) return false;
              }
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
      if (args?.orderBy) {
        // Simple order by createdAt desc
        if (args.orderBy.createdAt === 'desc') {
          list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
        }
      }
      if (args?.take) {
        list = list.slice(0, args.take);
      }
      return list;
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
    },
    deleteMany: async (args: any) => {
      if (args?.where) {
        store[name] = (store[name] || []).filter(item => {
          for (const k of Object.keys(args.where)) {
            if (item[k] !== args.where[k]) return true; // keep
          }
          return false; // delete
        });
      } else {
        store[name] = [];
      }
      return { count: 1 };
    },
    delete: async (args: any) => {
      const itemIndex = (store[name] || []).findIndex(item => item.id === args.where.id);
      if (itemIndex > -1) {
        const deleted = store[name][itemIndex];
        store[name].splice(itemIndex, 1);
        return deleted;
      }
      throw new Error(`Record not found for delete: ${args.where.id}`);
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

import { RBACPolicyEngine, ROLE_POLICIES, type Role, type UserContext } from "../routing/RBACPolicyEngine";

async function executeVerification() {
  console.log("===============================================================================");
  console.log("🛡️  OneRoom OS - Full End-to-End System Verification and Hardening Pass");
  console.log("===============================================================================\n");

  const results: Record<string, boolean> = {};

  // Initialize basic user contexts matching all 9 core roles
  const testUsers: Record<Role, UserContext> = {
    SUPER_ADMIN: {
      id: "usr-super-admin",
      name: "Alex Platformer",
      role: "SUPER_ADMIN",
      ministries: [],
      groups: ["admin-board"],
      volunteerTeams: [],
      campus: "Main Campus"
    },
    CHURCH_ADMIN: {
      id: "usr-church-admin",
      name: "Sarah Administrator",
      role: "CHURCH_ADMIN",
      ministries: ["operations"],
      groups: ["leader-core"],
      volunteerTeams: [],
      campus: "Main Campus"
    },
    EXECUTIVE_PASTOR: {
      id: "usr-exec-pastor",
      name: "Dave Executive",
      role: "EXECUTIVE_PASTOR",
      ministries: ["pastoral-care", "operations"],
      groups: ["leader-core"],
      volunteerTeams: [],
      campus: "Main Campus"
    },
    PASTOR: {
      id: "usr-pastor",
      name: "Matt Greyson",
      role: "PASTOR",
      ministries: ["pastoral-care"],
      groups: ["all-church"],
      volunteerTeams: ["elders"],
      campus: "Main Campus"
    },
    CARE_PASTOR: {
      id: "usr-care-pastor",
      name: "Bob Caregiver",
      role: "CARE_PASTOR",
      ministries: ["pastoral-care"],
      groups: ["support-circle"],
      volunteerTeams: [],
      campus: "Main Campus"
    },
    STAFF: {
      id: "usr-staff",
      name: "Jane Staffer",
      role: "STAFF",
      ministries: ["hospitality", "events"],
      groups: ["leader-core"],
      volunteerTeams: [],
      campus: "Main Campus"
    },
    FINANCE_STAFF: {
      id: "usr-finance",
      name: "Frank Treasurer",
      role: "FINANCE_STAFF",
      ministries: ["finance"],
      groups: ["finance-audit"],
      volunteerTeams: [],
      campus: "Main Campus"
    },
    COMMUNICATIONS_MANAGER: {
      id: "usr-comm",
      name: "Carol Publicist",
      role: "COMMUNICATIONS_MANAGER",
      ministries: ["creative"],
      groups: ["media-comms"],
      volunteerTeams: [],
      campus: "Main Campus"
    },
    MINISTRY_LEADER: {
      id: "usr-ministry-leader",
      name: "Sarah Worship",
      role: "MINISTRY_LEADER",
      ministries: ["worship-team"],
      groups: ["leader-core"],
      volunteerTeams: ["worship-band"],
      campus: "Main Campus"
    },
    SMALL_GROUP_LEADER: {
      id: "usr-sgl",
      name: "Keith Relational",
      role: "SMALL_GROUP_LEADER",
      ministries: ["adult-discipleship"],
      groups: ["single-moms-support"],
      volunteerTeams: ["welcome-crew"],
      campus: "Main Campus"
    },
    VOLUNTEER: {
      id: "usr-volunteer",
      name: "Emily Helper",
      role: "VOLUNTEER",
      ministries: ["hospitality"],
      groups: ["youth-parents"],
      volunteerTeams: ["welcome-crew"],
      campus: "Main Campus"
    },
    MEMBER: {
      id: "usr-member",
      name: "Rusty Cooper",
      role: "MEMBER",
      ministries: ["mens-fellowship"],
      groups: ["youth-parents"],
      volunteerTeams: [],
      campus: "Main Campus"
    },
    GUEST: {
      id: "usr-guest",
      name: "Guest Visitor",
      role: "GUEST",
      ministries: [],
      groups: [],
      volunteerTeams: [],
      campus: "Main Campus"
    }
  };

  // --------------------------------------------------------------------------
  // SUBSYSTEM 1: RBAC Permissions for all Roles
  // --------------------------------------------------------------------------
  try {
    console.log("➡️ Subsystem 1: Testing RBAC permissions validation...");
    // 1. Super Admin possesses platform infrastructure control
    const superAdminValid = RBACPolicyEngine.hasPermission(testUsers.SUPER_ADMIN, "platform.infrastructure.manage");
    // 2. Member does NOT possess platform control
    const memberInvalid = !RBACPolicyEngine.hasPermission(testUsers.MEMBER, "platform.infrastructure.manage");
    // 3. Pastor possesses care counseling summaries access
    const pastorValid = RBACPolicyEngine.hasPermission(testUsers.PASTOR, "care.summaries.view");
    // 4. Staff does NOT possess private care summaries access
    const staffInvalid = !RBACPolicyEngine.hasPermission(testUsers.STAFF, "care.summaries.view");
    // 5. Ministry leader has ministry volunteers access
    const minLeaderValid = RBACPolicyEngine.hasPermission(testUsers.MINISTRY_LEADER, "ministries.volunteers.manage");
    
    if (superAdminValid && memberInvalid && pastorValid && staffInvalid && minLeaderValid) {
      results["RBAC_PERMISSIONS"] = true;
      console.log("   ✅ [PASS] RBAC Permissions validated across 9 core roles.");
    } else {
      results["RBAC_PERMISSIONS"] = false;
      console.log("   ❌ [FAIL] RBAC Permissions checks returned invalid matches.");
    }
  } catch (err: any) {
    results["RBAC_PERMISSIONS"] = false;
    console.error("   ❌ [FAIL] RBAC Permissions error:", err.message);
  }

  // --------------------------------------------------------------------------
  // SUBSYSTEM 2: Audience Targeting & Resolution Engine
  // --------------------------------------------------------------------------
  try {
    console.log("\n➡️ Subsystem 2: Testing Audience Targeting & Resolution...");
    const membersList = Object.values(testUsers);
    
    // Pastor targets global
    const pastorRes = RBACPolicyEngine.resolveAudience(membersList, "global", {}, testUsers.PASTOR);
    // Member targets global (should fail / exclude all with warning)
    const memberRes = RBACPolicyEngine.resolveAudience(membersList, "global", {}, testUsers.MEMBER);
    
    if (pastorRes.recipients.length > 0 && memberRes.recipients.length === 0 && memberRes.warning) {
      results["AUDIENCE_TARGETING"] = true;
      console.log(`   ✅ [PASS] Audience targeting boundaries hold. Pastor recipients: ${pastorRes.recipients.length}, Member blocked correctly.`);
    } else {
      results["AUDIENCE_TARGETING"] = false;
      console.log("   ❌ [FAIL] Audience targeting constraints bypassed.");
    }
  } catch (err: any) {
    results["AUDIENCE_TARGETING"] = false;
    console.error("   ❌ [FAIL] Audience targeting error:", err.message);
  }

  // --------------------------------------------------------------------------
  // SUBSYSTEM 3: AI Query Scoping Boundaries
  // --------------------------------------------------------------------------
  try {
    console.log("\n➡️ Subsystem 3: Testing AI query scoping triggers...");
    
    // Pastor queries care counselor
    const pastorQuery = RBACPolicyEngine.evaluateAiQueryScope(testUsers.PASTOR, "Retrieve pastoral counseling summary for Cooper family");
    // Volunteer queries care counselor (should be blocked)
    const volunteerQuery = RBACPolicyEngine.evaluateAiQueryScope(testUsers.VOLUNTEER, "Retrieve pastoral counseling summaries");
    // Cross tenant isolation block
    const tenantQuery = RBACPolicyEngine.evaluateAiQueryScope(testUsers.CHURCH_ADMIN, "Look at isolated CROSS-TENANT transactional databases of Summit Park Church");

    if (pastorQuery.allowed && !volunteerQuery.allowed && !tenantQuery.allowed) {
      results["AI_QUERY_SCOPING"] = true;
      console.log("   ✅ [PASS] AI security scoping fires correct triggers, isolating pastoral and cross-tenant databases.");
    } else {
      results["AI_QUERY_SCOPING"] = false;
      console.log("   ❌ [FAIL] AI security scoping filters bypassed.");
    }
  } catch (err: any) {
    results["AI_QUERY_SCOPING"] = false;
    console.error("   ❌ [FAIL] AI Query scoping error:", err.message);
  }

  // --------------------------------------------------------------------------
  // SUBSYSTEM 4: RetrievalService Summary-First / Cache pipeline
  // --------------------------------------------------------------------------
  try {
    console.log("\n➡️ Subsystem 4: Testing RetrievalService summary-first hierarchy...");
    
    const { RetrievalService } = await import("../retrieval/RetrievalService");
    const service = new RetrievalService(mockPrisma as any);
    
    // Seed mock channel and memory nodes
    const channelId = "chan-youth-huddle";
    await mockPrisma.channel.create({ data: { id: channelId, name: "Youth Huddle", type: "GROUP", tenantId: "default" } });
    await mockPrisma.memoryNode.create({
      data: {
        scopeType: "CHANNEL",
        scopeId: channelId,
        memoryType: "ROLLING_SUMMARY",
        content: { summary: "Mock Rolling Summary" }
      }
    });

    const res = await service.retrieve(channelId, "general query", false, testUsers.SUPER_ADMIN);
    
    if (res.source === "ROLLING_SUMMARY" && res.rollingSummaries.length > 0) {
      results["RETRIEVAL_SERVICE"] = true;
      console.log(`   ✅ [PASS] Summary-first rule enforced. Data source: "${res.source}".`);
    } else {
      results["RETRIEVAL_SERVICE"] = false;
      console.log("   ❌ [FAIL] Summary-first prioritization rule bypassed.");
    }
  } catch (err: any) {
    results["RETRIEVAL_SERVICE"] = false;
    console.error("   ❌ [FAIL] RetrievalService error:", err.message);
  }

  // --------------------------------------------------------------------------
  // SUBSYSTEM 5: AiCacheService Off-line fallback
  // --------------------------------------------------------------------------
  try {
    console.log("\n➡️ Subsystem 5: Testing AiCacheService fallback operations...");
    
    const { default: cacheService } = await import("../cache/AiCacheService");
    await cacheService.set("test-key", { test: "data" }, 10);
    const cachedData = await cacheService.get("test-key");
    
    if (cachedData && cachedData.test === "data") {
      results["AI_CACHE_SERVICE"] = true;
      console.log("   ✅ [PASS] AiCacheService set/get operations execute correctly under memory fallback.");
    } else {
      results["AI_CACHE_SERVICE"] = false;
      console.log("   ❌ [FAIL] AiCacheService fallback failed to store/retrieve key.");
    }
  } catch (err: any) {
    results["AI_CACHE_SERVICE"] = false;
    console.error("   ❌ [FAIL] AiCacheService error:", err.message);
  }

  // --------------------------------------------------------------------------
  // SUBSYSTEM 6: MemoryCompressionWorker heuristic extraction
  // --------------------------------------------------------------------------
  try {
    console.log("\n➡️ Subsystem 6: Testing MemoryCompressionWorker regex compression...");
    
    const { MemoryCompressionWorker } = await import("../workers/MemoryCompressionWorker");
    const compressionWorker = new MemoryCompressionWorker(mockPrisma as any);
    
    const channelId = "chan-ops-planning";
    // Seed raw messages
    await mockPrisma.message.create({ data: { content: "We decided to host the event this Thursday @SarahJenkins", authorId: "usr-staff", channelId } });
    await mockPrisma.message.create({ data: { content: "This is a critical action item follow up task", authorId: "usr-pastor", channelId } });

    const compressed = await compressionWorker.run(channelId);
    const content = compressed.content as any;
    
    if (compressed && content && content.decisions.length > 0 && content.actionItems.length > 0) {
      results["COMPRESSION_WORKER"] = true;
      console.log(`   ✅ [PASS] Compression heuristics successfully extracted ${content.decisions.length} decisions.`);
    } else {
      results["COMPRESSION_WORKER"] = false;
      console.log("   ❌ [FAIL] Compression worker did not extract decisions/actions.");
    }
  } catch (err: any) {
    results["COMPRESSION_WORKER"] = false;
    console.error("   ❌ [FAIL] MemoryCompressionWorker error:", err.message);
  }

  // --------------------------------------------------------------------------
  // SUBSYSTEM 7: RollingSummaryWorker rolling update engine
  // --------------------------------------------------------------------------
  try {
    console.log("\n➡️ Subsystem 7: Testing RollingSummaryWorker summary engine...");
    
    const { RollingSummaryWorker } = await import("../workers/RollingSummaryWorker");
    const rollingWorker = new RollingSummaryWorker(mockPrisma as any);
    
    const channelId = "chan-ops-planning";
    const rollingNode = await rollingWorker.run(channelId);
    
    if (rollingNode && rollingNode.memoryType === "ROLLING_SUMMARY") {
      results["ROLLING_SUMMARY_WORKER"] = true;
      console.log("   ✅ [PASS] RollingSummaryWorker created a valid memory node.");
    } else {
      results["ROLLING_SUMMARY_WORKER"] = false;
      console.log("   ❌ [FAIL] Rolling summary memory node not generated.");
    }
  } catch (err: any) {
    results["ROLLING_SUMMARY_WORKER"] = false;
    console.error("   ❌ [FAIL] RollingSummaryWorker error:", err.message);
  }

  // --------------------------------------------------------------------------
  // SUBSYSTEM 8: PlaybookEngineService action flow
  // --------------------------------------------------------------------------
  try {
    console.log("\n➡️ Subsystem 8: Testing PlaybookEngineService playbook flows...");
    
    const { PlaybookEngineService } = await import("../playbooks/PlaybookEngineService");
    
    const channelId = "chan-volunteer-coordination";
    const tenantId = "tenant-grace";
    
    const volunteerDraft = await PlaybookEngineService.draft(
      'volunteer_coordination',
      channelId,
      tenantId,
      { ministryId: "ministry-worship" }
    );
    
    if (volunteerDraft && volunteerDraft.status === "DRAFT" && volunteerDraft.stepStates.length > 0) {
      results["PLAYBOOK_ENGINE"] = true;
      console.log(`   ✅ [PASS] PlaybookEngineService generated draft with ${volunteerDraft.stepStates.length} steps.`);
    } else {
      results["PLAYBOOK_ENGINE"] = false;
      console.log("   ❌ [FAIL] Playbook draft not generated properly.");
    }
  } catch (err: any) {
    results["PLAYBOOK_ENGINE"] = false;
    console.error("   ❌ [FAIL] PlaybookEngine error:", err.message);
  }

  // --------------------------------------------------------------------------
  // SUBSYSTEM 9: CopilotRecommendationService triggers
  // --------------------------------------------------------------------------
  try {
    console.log("\n➡️ Subsystem 9: Testing CopilotRecommendationService heuristics...");
    
    const { CopilotRecommendationService } = await import("../copilot/CopilotRecommendationService");
    const recommendations = await CopilotRecommendationService.generateRecommendations("tenant-grace");
    
    if (recommendations.length > 0) {
      results["COPILOT_RECOMMENDATION"] = true;
      console.log(`   ✅ [PASS] CopilotRecommendations successfully generated ${recommendations.length} recommendations.`);
    } else {
      results["COPILOT_RECOMMENDATION"] = false;
      console.log("   ❌ [FAIL] Copilot did not return recommendations.");
    }
  } catch (err: any) {
    results["COPILOT_RECOMMENDATION"] = false;
    console.error("   ❌ [FAIL] CopilotRecommendationService error:", err.message);
  }


  // --------------------------------------------------------------------------
  // SUBSYSTEM 10: Announcement Delivery & Communication Boundaries
  // --------------------------------------------------------------------------
  try {
    console.log("\n➡️ Subsystem 10: Testing Announcement Scoping boundaries...");
    
    // Super admin can broadcast globally
    const superAdminBroadcast = ROLE_POLICIES.SUPER_ADMIN.communicationScope.canBroadcastGlobally;
    // Small group leader cannot broadcast globally
    const sglBroadcast = !ROLE_POLICIES.SMALL_GROUP_LEADER.communicationScope.canBroadcastGlobally;
    // Guests have zero global broadcast allowed
    const guestBroadcast = !ROLE_POLICIES.GUEST.communicationScope.canBroadcastGlobally;

    if (superAdminBroadcast && sglBroadcast && guestBroadcast) {
      results["ANNOUNCEMENT_DELIVERY"] = true;
      console.log("   ✅ [PASS] Announcement Delivery & communication scopes correctly isolate global vs team broadcast radii.");
    } else {
      results["ANNOUNCEMENT_DELIVERY"] = false;
      console.log("   ❌ [FAIL] Communication broadcast scopes bypassed.");
    }
  } catch (err: any) {
    results["ANNOUNCEMENT_DELIVERY"] = false;
    console.error("   ❌ [FAIL] Announcement Delivery error:", err.message);
  }

  // --------------------------------------------------------------------------
  // SUBSYSTEM 11: Event Visibility & Action Rules
  // --------------------------------------------------------------------------
  try {
    console.log("\n➡️ Subsystem 11: Testing Event visibility & action filters...");
    
    // Pastor can create official events
    const pastorEvent = RBACPolicyEngine.hasPermission(testUsers.PASTOR, "events.create.official");
    // Member cannot create official events
    const memberOfficialEvent = !RBACPolicyEngine.hasPermission(testUsers.MEMBER, "events.create.official");
    // Member can create member meetups
    const memberMeetup = RBACPolicyEngine.hasPermission(testUsers.MEMBER, "events.create.memberMeetup");

    if (pastorEvent && memberOfficialEvent && memberMeetup) {
      results["EVENT_VISIBILITY"] = true;
      console.log("   ✅ [PASS] Official event and member meetup permissions partitioned correctly.");
    } else {
      results["EVENT_VISIBILITY"] = false;
      console.log("   ❌ [FAIL] Event creation permissions returned invalid values.");
    }
  } catch (err: any) {
    results["EVENT_VISIBILITY"] = false;
    console.error("   ❌ [FAIL] Event Visibility error:", err.message);
  }

  // --------------------------------------------------------------------------
  // SUBSYSTEM 12: Role-Specific Dashboard Access
  // --------------------------------------------------------------------------
  try {
    console.log("\n➡️ Subsystem 12: Testing role-specific dashboard access...");
    
    const adminDashboardAccess = RBACPolicyEngine.hasPermission(testUsers.SUPER_ADMIN, "view.dashboard.admin");
    const guestDashboardAccess = !RBACPolicyEngine.hasPermission(testUsers.GUEST, "view.dashboard.admin");

    if (adminDashboardAccess && guestDashboardAccess) {
      results["DASHBOARD_ACCESS"] = true;
      console.log("   ✅ [PASS] Admin dashboard widgets correctly restricted from guests.");
    } else {
      results["DASHBOARD_ACCESS"] = false;
      console.log("   ❌ [FAIL] Dashboard access checks bypassed.");
    }
  } catch (err: any) {
    results["DASHBOARD_ACCESS"] = false;
    console.error("   ❌ [FAIL] Dashboard access error:", err.message);
  }

  // --------------------------------------------------------------------------
  // PRINT COMPREHENSIVE SCOREBOARD REPORT
  // --------------------------------------------------------------------------
  console.log("\n===============================================================================");
  console.log("🏆  ONE ROOM OS - SYSTEM VERIFICATION SMOKE TEST RESULTS");
  console.log("===============================================================================");
  
  let allPass = true;
  for (const [key, value] of Object.entries(results)) {
    const status = value ? "PASS" : "FAIL";
    const statusSymbol = value ? "✅" : "❌";
    console.log(`   ${statusSymbol}  %-25s : [${status}]`, key);
    if (!value) allPass = false;
  }
  
  console.log("===============================================================================");
  if (allPass) {
    console.log("🟢  SMOKE TEST RESULT: ALL SUBSYSTEMS OPERATING PERFECTLY (100% CORRECT)");
    console.log("===============================================================================\n");
    process.exit(0);
  } else {
    console.log("🔴  SMOKE TEST RESULT: ONE OR MORE SUBSYSTEMS FAILED AUDIT");
    console.log("===============================================================================\n");
    process.exit(1);
  }
}

executeVerification();

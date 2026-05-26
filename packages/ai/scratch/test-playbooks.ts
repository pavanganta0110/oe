// Setup Mock Prisma Database FIRST (No top-level imports to avoid ES6 hoisting)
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

async function runTest() {
  console.log('🏁 Starting Playbook & Workflow Orchestration E2E Integration Test...\n');

  // Dynamically import PlaybookEngineService AFTER global prisma mock is registered!
  const { PlaybookEngineService } = await import('../playbooks/PlaybookEngineService');

  console.log('🛠️ Setting up tenant and user database dependencies...');
  
  const tenant = await mockPrisma.tenant.create({
    data: { name: 'E2E Playbook Testing Inc.' },
  });
  
  const user = await mockPrisma.user.create({
    data: {
      tenantId: tenant.id,
      email: 'playbook-admin@test.org',
      passwordHash: '$2b$10$abcdefghijklmnopqrstuv',
      firstName: 'Alex',
      lastName: 'Pastor',
      role: 'ADMIN',
    },
  });

  // Create three active volunteer members
  const volunteersData = [
    { firstName: 'Sarah', lastName: 'Jenkins', email: 'sarah@church.org' },
    { firstName: 'David', lastName: 'Miller', email: 'david@church.org' },
    { firstName: 'Emily', lastName: 'Taylor', email: 'emily@church.org' },
  ];
  for (const vol of volunteersData) {
    await mockPrisma.user.create({
      data: {
        tenantId: tenant.id,
        email: vol.email,
        passwordHash: '$2b$10$abcdefghijklmnopqrstuv',
        firstName: vol.firstName,
        lastName: vol.lastName,
        role: 'MEMBER',
      },
    });
  }

  const channel = await mockPrisma.channel.create({
    data: {
      tenantId: tenant.id,
      name: 'coordination-channel',
      type: 'GROUP',
    },
  });

  const ministry = await mockPrisma.ministry.create({
    data: {
      tenantId: tenant.id,
      name: 'Worship Team',
      description: 'Worship and music coordination group.',
    },
  });

  console.log(`✅ Dependencies ready! Tenant: "${tenant.name}", Ministry: "${ministry.name}", Admin: "${user.firstName}".\n`);

  // ==========================================
  // TEST 1: Volunteer Coordination Playbook
  // ==========================================
  console.log('🤖 Test 1: Drafting Volunteer Coordination Playbook...');
  const volunteerDraft = await PlaybookEngineService.draft(
    'volunteer_coordination',
    channel.id,
    tenant.id,
    { ministryId: ministry.id }
  );

  console.log('📌 Draft successfully generated!');
  console.log(`🔑 Draft ID: ${volunteerDraft.executionId}`);
  console.log(`🚦 Initial Status: ${volunteerDraft.status} (Expected: DRAFT)`);
  console.log('📃 Proposed Step Explainability:');
  for (const step of volunteerDraft.stepStates) {
    console.log(`   - [${step.stepId}]: "${step.explanation}"`);
  }

  // Verification of step state count
  if (volunteerDraft.stepStates.length !== 3) {
    throw new Error('Volunteer Coordination playbook should contain exactly 3 steps.');
  }
  console.log('✅ Draft looks perfect! Proceeding to execution...');

  // Approve and execute
  console.log('🚀 Approving and executing volunteer assignments...');
  const volunteerExecuted = await PlaybookEngineService.execute(volunteerDraft.executionId, user.id);
  console.log(`🚦 End Status: ${volunteerExecuted.status} (Expected: COMPLETED)`);
  
  // Verify Database Side-Effects
  const activeMemberships = await mockPrisma.ministryMember.findMany({
    where: { ministryId: ministry.id },
  });
  console.log(`👥 Active Ministry Members: ${activeMemberships.length}`);
  
  const notificationsCount = await mockPrisma.notification.findMany({
    where: { tenantId: tenant.id, type: 'REMINDER' },
  });
  console.log(`🔔 Active Coordination Reminders: ${notificationsCount.length}`);

  if (activeMemberships.length === 0 || notificationsCount.length === 0) {
    throw new Error('Action failed to create DB side effects.');
  }
  console.log('✅ Sequential execution succeeded beautifully!');

  // ==========================================
  // TEST 2: Reversibility & Rollback Verification
  // ==========================================
  console.log('\n↩️ Test 2: Triggering Manual Rollback (Undo Actions)...');
  const rolledBack = await PlaybookEngineService.rollback(volunteerDraft.executionId, user.id);
  console.log(`🚦 End Status: ${rolledBack.status} (Expected: ROLLEDBACK)`);

  const activeMembershipsPostRollback = await mockPrisma.ministryMember.findMany({
    where: { ministryId: ministry.id },
  });
  const notificationsPostRollback = await mockPrisma.notification.findMany({
    where: { tenantId: tenant.id, type: 'REMINDER' },
  });

  console.log(`👥 Ministry Members remaining: ${activeMembershipsPostRollback.length} (Expected: 0)`);
  console.log(`🔔 Notifications remaining: ${notificationsPostRollback.length} (Expected: 0)`);

  if (activeMembershipsPostRollback.length > 0 || notificationsPostRollback.length > 0) {
    throw new Error('Rollback failed to reverse mutations.');
  }

  // Verify Audit Logs
  const auditLogs = await mockPrisma.auditLog.findMany({
    where: { tenantId: tenant.id, userId: user.id },
  });
  console.log(`📜 Total Audit Logs Written: ${auditLogs.length}`);
  // Since mock database returns in insertion order, the latest log is at the end of the array!
  const latestAuditLog = auditLogs[auditLogs.length - 1];
  console.log('📝 Last Action Recorded:', latestAuditLog.action);
  if (latestAuditLog.action !== 'PLAYBOOK_ROLLEDBACK') {
    throw new Error('Audit log action history mismatch.');
  }

  console.log('✅ Reversibility & rollback verified successfully!');

  // ==========================================
  // TEST 3: Event Preparation Playbook
  // ==========================================
  console.log('\n🤖 Test 3: Drafting Event Preparation Playbook...');
  const eventDraft = await PlaybookEngineService.draft(
    'event_preparation',
    channel.id,
    tenant.id,
    { title: 'Sunday Worship Setup', startTime: new Date(Date.now() + 86400000).toISOString() }
  );

  console.log('🚀 Executing Event Playbook...');
  const eventExecuted = await PlaybookEngineService.execute(eventDraft.executionId, user.id);
  console.log(`🚦 Status: ${eventExecuted.status} (Expected: COMPLETED)`);

  const createdEvents = await mockPrisma.event.findMany({
    where: { tenantId: tenant.id, title: 'Sunday Worship Setup' },
  });
  console.log(`📅 Created Event Matches: ${createdEvents.length}`);
  if (createdEvents.length === 0) {
    throw new Error('Failed to create calendar event.');
  }
  console.log('✅ Event preparation completed successfully!');

  console.log('\n🎉 ALL Orchestration Engine Tests PASSED successfully!');
}

runTest()
  .catch((err) => {
    console.error('❌ E2E Integration Test Failed:', err);
    process.exit(1);
  })
  .finally(() => {
    process.exit(0);
  });

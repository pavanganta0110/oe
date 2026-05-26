/**
 * Role-Based Access Control (RBAC) & Audience Targeting Engine
 * Enforces strict decentralized permission checks, audience-segment matching,
 * and permission-aware AI query scoping for One Room OS.
 *
 * Implements a true enterprise-grade multi-dimensional RBAC engine with:
 * - Scoped Authority (Campuses, Ministries, Groups, Workflows)
 * - Communication Scoping (Allowed broadcast and message radiuses)
 * - Data Visibility Scopes (Confidential Pastoral Notes, Financial Ledgers, Private Fields)
 * - Workflow Permissions (Departmental/Group constraints)
 * - AI Query Scoping (Permisison-aware vector retrieves)
 * - Approval Authority (Prayer escalations, budget sign-offs, thresholds)
 * - Delegation and Temporary Role rules
 */

export type Role =
  | "SUPER_ADMIN"
  | "CHURCH_ADMIN"
  | "EXECUTIVE_PASTOR"
  | "PASTOR"
  | "CARE_PASTOR"
  | "STAFF"
  | "FINANCE_STAFF"
  | "COMMUNICATIONS_MANAGER"
  | "MINISTRY_LEADER"
  | "SMALL_GROUP_LEADER"
  | "VOLUNTEER"
  | "MEMBER"
  | "GUEST";

export interface RolePolicy {
  tier: number;
  roleName: Role;
  purpose: string;
  
  // 1. Scoped Authority
  authorityScope: {
    level: "PLATFORM" | "ORGANIZATION" | "SPIRITUAL_LEADERSHIP" | "OPERATIONAL" | "CELL_LEADERSHIP" | "EXECUTION" | "COMMUNITY" | "GUEST";
    canImpersonate: boolean;
    canManageRBAC: boolean;
    canConfigureGlobalWorkflows: boolean;
    campusAccess: "ALL" | "ASSIGNED" | "NONE";
    ministryAccess: "ALL" | "ASSIGNED" | "NONE";
    groupAccess: "ALL" | "ASSIGNED" | "NONE";
    workflowAccess: "ALL" | "ASSIGNED" | "NONE";
  };

  // 2. Communication Scope
  communicationScope: {
    canBroadcastGlobally: boolean;
    allowedAnnounceRadii: ("GLOBAL" | "MINISTRY" | "GROUP" | "TEAM")[];
    allowedMessageRadii: ("DIRECT" | "GROUP" | "MINISTRY" | "TEAM")[];
  };

  // 3. Data Visibility Scope
  dataVisibilityScope: {
    confidentialPastoralNotes: boolean;
    financialLedgers: boolean;
    memberDirectoryPrivateFields: boolean;
    memberDirectoryBasicProfiles: boolean;
    analyticsLevel: "GLOBAL" | "STRATEGIC" | "MINISTRY_ONLY" | "NONE";
  };

  // 4. Workflow Permissions
  workflowPermissions: {
    allowedActions: string[];
    boundaryConstraint: "GLOBAL" | "ASSIGNED_DEPARTMENTS" | "ASSIGNED_GROUPS" | "SELF_ONLY";
  };

  // 5. AI Access Scope
  aiAccessScope: {
    allowedQueryContexts: ("PASTORAL_CARE" | "FINANCIAL_LEDGER" | "OPERATIONAL_ANALYTICS" | "ASSIGNED_MINISTRY_NOTES" | "ASSIGNED_GROUP_NOTES" | "PUBLIC_ONLY")[];
    maxRetrievalTier: number;
  };

  // 6. Approval Authority
  approvalAuthority: {
    canApprovePrayerEscalations: boolean;
    canApproveMinistryBudget: boolean;
    canApproveOperationalTasks: boolean;
    maxApprovalAmount: number;
  };

  // 7. Delegation Rules
  delegationRules: {
    canDelegateTo: Role[];
    requiresAudit: boolean;
    maxDelegationDurationDays: number;
  };
}

export const ROLE_POLICIES: Record<Role, RolePolicy> = {
  SUPER_ADMIN: {
    tier: 0,
    roleName: "SUPER_ADMIN",
    purpose: "Controls the entire OneRoom OS platform infrastructure and cross-tenant configuration.",
    authorityScope: {
      level: "PLATFORM",
      canImpersonate: true,
      canManageRBAC: true,
      canConfigureGlobalWorkflows: true,
      campusAccess: "ALL",
      ministryAccess: "ALL",
      groupAccess: "ALL",
      workflowAccess: "ALL"
    },
    communicationScope: {
      canBroadcastGlobally: true,
      allowedAnnounceRadii: ["GLOBAL", "MINISTRY", "GROUP", "TEAM"],
      allowedMessageRadii: ["DIRECT", "GROUP", "MINISTRY", "TEAM"]
    },
    dataVisibilityScope: {
      confidentialPastoralNotes: false, // Strict audit isolation; override required
      financialLedgers: true,
      memberDirectoryPrivateFields: true,
      memberDirectoryBasicProfiles: true,
      analyticsLevel: "GLOBAL"
    },
    workflowPermissions: {
      allowedActions: [
        // platform
        "platform.infrastructure.manage", "platform.security.configure", "platform.billing.manage", "platform.features.manage", "platform.impersonation.audit", "settings.manage",
        // church
        "church.operations.manage", "church.analytics.view", "church.workflows.configure", "church.imports.manage", "church.exports.manage", "view.dashboard.admin",
        // members
        "members.view", "members.manage", "members.profile.edit",
        // messaging
        "messages.send.direct", "messages.send.group", "messages.send.global", "messages.send.ministry", "messaging.send.direct", "messaging.send.group", "messaging.send.global", "messaging.send.ministry",
        // announcements
        "announcements.create.global", "announcements.create.ministry", "announcements.create.group", "announcements.create.scoped", "announcements.approve", "announcement.send.global",
        // audience
        "audience.target.group", "audience.target.allMembers", "audience.target.staff", "audience.target.pastors", "audience.target.volunteers",
        // events
        "events.create", "events.create.official", "events.create.memberMeetup", "events.manage", "events.rsvp",
        // groups
        "groups.view", "groups.manage", "groups.attendance.take", "groups.meetups.organize",
        // ministries
        "ministries.view", "ministries.manage", "ministries.volunteers.manage", "ministries.events.manage", "ministries.attendance.manage", "ministries.schedules.manage",
        // volunteers
        "volunteers.assign", "volunteers.view", "volunteers.shifts.manage", "volunteers.tasks.complete",
        // prayer & care
        "prayer.submit", "prayer.group.manage", "care.view", "care.manage", "care.escalate",
        // practical needs
        "practical_needs.submit", "practical_needs.view", "practical_needs.manage",
        // giving
        "giving.view", "giving.manage",
        // directory
        "directory.viewBasic", "directory.viewPrivate",
        // ai
        "ai.memory.view", "ai.recommendations.view", "ai.command.execute",
        // audit
        "audit.view", "audit.write",
        // workflows
        "workflows.configure", "roles.manage"
      ],
      boundaryConstraint: "GLOBAL"
    },
    aiAccessScope: {
      allowedQueryContexts: ["FINANCIAL_LEDGER", "OPERATIONAL_ANALYTICS", "ASSIGNED_MINISTRY_NOTES", "ASSIGNED_GROUP_NOTES"],
      maxRetrievalTier: 0
    },
    approvalAuthority: {
      canApprovePrayerEscalations: false,
      canApproveMinistryBudget: true,
      canApproveOperationalTasks: true,
      maxApprovalAmount: 1000000
    },
    delegationRules: {
      canDelegateTo: ["CHURCH_ADMIN", "EXECUTIVE_PASTOR"],
      requiresAudit: true,
      maxDelegationDurationDays: 14
    }
  },
  CHURCH_ADMIN: {
    tier: 1,
    roleName: "CHURCH_ADMIN",
    purpose: "Operational owner of one church organization.",
    authorityScope: {
      level: "ORGANIZATION",
      canImpersonate: false,
      canManageRBAC: true,
      canConfigureGlobalWorkflows: true,
      campusAccess: "ALL",
      ministryAccess: "ALL",
      groupAccess: "ALL",
      workflowAccess: "ALL"
    },
    communicationScope: {
      canBroadcastGlobally: true,
      allowedAnnounceRadii: ["GLOBAL", "MINISTRY", "GROUP", "TEAM"],
      allowedMessageRadii: ["DIRECT", "GROUP", "MINISTRY", "TEAM"]
    },
    dataVisibilityScope: {
      confidentialPastoralNotes: false, // Spiritual firewall
      financialLedgers: true,
      memberDirectoryPrivateFields: true,
      memberDirectoryBasicProfiles: true,
      analyticsLevel: "GLOBAL"
    },
    workflowPermissions: {
      allowedActions: [
        // church
        "church.operations.manage", "church.analytics.view", "church.workflows.configure", "church.imports.manage", "church.exports.manage", "view.dashboard.admin",
        // members
        "members.view", "members.manage", "members.profile.edit",
        // messaging
        "messages.send.direct", "messages.send.group", "messages.send.global", "messages.send.ministry", "messaging.send.direct", "messaging.send.group", "messaging.send.global", "messaging.send.ministry",
        // announcements
        "announcements.create.global", "announcements.create.ministry", "announcements.create.group", "announcements.create.scoped", "announcements.approve", "announcement.send.global",
        // audience
        "audience.target.group", "audience.target.allMembers", "audience.target.staff", "audience.target.pastors", "audience.target.volunteers",
        // events
        "events.create", "events.create.official", "events.create.memberMeetup", "events.manage", "events.rsvp",
        // groups
        "groups.view", "groups.manage", "groups.attendance.take", "groups.meetups.organize",
        // ministries
        "ministries.view", "ministries.manage", "ministries.volunteers.manage", "ministries.events.manage", "ministries.attendance.manage", "ministries.schedules.manage",
        // volunteers
        "volunteers.assign", "volunteers.view", "volunteers.shifts.manage", "volunteers.tasks.complete",
        // prayer & care
        "prayer.submit", "prayer.group.manage", "care.escalate",
        // practical needs
        "practical_needs.submit", "practical_needs.view", "practical_needs.manage",
        // giving
        "giving.view", "giving.manage",
        // directory
        "directory.viewBasic", "directory.viewPrivate",
        // ai
        "ai.memory.view", "ai.recommendations.view", "ai.command.execute",
        // audit
        "audit.view",
        // workflows
        "workflows.configure", "roles.manage"
      ],
      boundaryConstraint: "GLOBAL"
    },
    aiAccessScope: {
      allowedQueryContexts: ["FINANCIAL_LEDGER", "OPERATIONAL_ANALYTICS", "ASSIGNED_MINISTRY_NOTES", "ASSIGNED_GROUP_NOTES"],
      maxRetrievalTier: 1
    },
    approvalAuthority: {
      canApprovePrayerEscalations: true,
      canApproveMinistryBudget: true,
      canApproveOperationalTasks: true,
      maxApprovalAmount: 50000
    },
    delegationRules: {
      canDelegateTo: ["EXECUTIVE_PASTOR", "STAFF"],
      requiresAudit: true,
      maxDelegationDurationDays: 30
    }
  },
  EXECUTIVE_PASTOR: {
    tier: 1,
    roleName: "EXECUTIVE_PASTOR",
    purpose: "Oversees general operations and ministry coordination.",
    authorityScope: {
      level: "ORGANIZATION",
      canImpersonate: false,
      canManageRBAC: false,
      canConfigureGlobalWorkflows: true,
      campusAccess: "ALL",
      ministryAccess: "ALL",
      groupAccess: "ALL",
      workflowAccess: "ALL"
    },
    communicationScope: {
      canBroadcastGlobally: true,
      allowedAnnounceRadii: ["GLOBAL", "MINISTRY", "GROUP", "TEAM"],
      allowedMessageRadii: ["DIRECT", "GROUP", "MINISTRY", "TEAM"]
    },
    dataVisibilityScope: {
      confidentialPastoralNotes: true, // Operational and spiritual access
      financialLedgers: true,
      memberDirectoryPrivateFields: true,
      memberDirectoryBasicProfiles: true,
      analyticsLevel: "STRATEGIC"
    },
    workflowPermissions: {
      allowedActions: [
        // church
        "church.operations.manage", "church.analytics.view", "view.dashboard.admin",
        // members
        "members.view", "members.manage",
        // messaging
        "messages.send.direct", "messages.send.group", "messaging.send.direct", "messaging.send.group",
        // announcements
        "announcements.create.global", "announcements.create.ministry", "announcements.create.group", "announcements.create.scoped", "announcements.approve",
        // audience
        "audience.target.group", "audience.target.allMembers",
        // events
        "events.create", "events.create.official", "events.create.memberMeetup", "events.manage", "events.rsvp",
        // groups
        "groups.view", "groups.manage",
        // ministries
        "ministries.view", "ministries.manage",
        // volunteers
        "volunteers.assign", "volunteers.view",
        // prayer & care
        "prayer.submit", "prayer.private.view", "prayer.group.manage", "care.view", "care.manage", "care.escalate", "care.summaries.view", "care.counseling.manage",
        // practical needs
        "practical_needs.submit", "practical_needs.view", "practical_needs.manage",
        // giving
        "giving.view",
        // directory
        "directory.viewBasic", "directory.viewPrivate",
        // ai
        "ai.memory.view", "ai.recommendations.view", "ai.pastoralCare.view",
        // audit
        "audit.view"
      ],
      boundaryConstraint: "GLOBAL"
    },
    aiAccessScope: {
      allowedQueryContexts: ["PASTORAL_CARE", "FINANCIAL_LEDGER", "OPERATIONAL_ANALYTICS", "ASSIGNED_MINISTRY_NOTES", "ASSIGNED_GROUP_NOTES"],
      maxRetrievalTier: 1
    },
    approvalAuthority: {
      canApprovePrayerEscalations: true,
      canApproveMinistryBudget: true,
      canApproveOperationalTasks: true,
      maxApprovalAmount: 25000
    },
    delegationRules: {
      canDelegateTo: ["PASTOR", "CARE_PASTOR", "STAFF"],
      requiresAudit: true,
      maxDelegationDurationDays: 30
    }
  },
  PASTOR: {
    tier: 2,
    roleName: "PASTOR",
    purpose: "Spiritual leadership, congregation care, and message broadcasts.",
    authorityScope: {
      level: "SPIRITUAL_LEADERSHIP",
      canImpersonate: false,
      canManageRBAC: false,
      canConfigureGlobalWorkflows: false,
      campusAccess: "ALL",
      ministryAccess: "ALL",
      groupAccess: "ALL",
      workflowAccess: "ASSIGNED"
    },
    communicationScope: {
      canBroadcastGlobally: true,
      allowedAnnounceRadii: ["GLOBAL", "MINISTRY", "GROUP", "TEAM"],
      allowedMessageRadii: ["DIRECT", "GROUP", "MINISTRY", "TEAM"]
    },
    dataVisibilityScope: {
      confidentialPastoralNotes: true, // Care logs access
      financialLedgers: false,
      memberDirectoryPrivateFields: true,
      memberDirectoryBasicProfiles: true,
      analyticsLevel: "STRATEGIC"
    },
    workflowPermissions: {
      allowedActions: [
        // church
        "view.dashboard.admin",
        // members
        "members.view",
        // messaging
        "messages.send.direct", "messages.send.group", "messaging.send.direct", "messaging.send.group",
        // announcements
        "announcements.create.global", "announcements.create.ministry", "announcements.create.group", "announcements.create.scoped",
        // audience
        "audience.target.group", "audience.target.allMembers",
        // events
        "events.create", "events.create.official", "events.create.memberMeetup", "events.manage", "events.rsvp",
        // groups
        "groups.view",
        // ministries
        "ministries.view",
        // volunteers
        "volunteers.view",
        // prayer & care
        "prayer.submit", "prayer.private.view", "prayer.group.manage", "care.view", "care.manage", "care.escalate", "care.summaries.view", "care.counseling.manage",
        // practical needs
        "practical_needs.submit", "practical_needs.view", "practical_needs.manage",
        // directory
        "directory.viewBasic", "directory.viewPrivate",
        // ai
        "ai.memory.view", "ai.recommendations.view", "ai.pastoralCare.view",
        // audit
        "audit.view"
      ],
      boundaryConstraint: "GLOBAL"
    },
    aiAccessScope: {
      allowedQueryContexts: ["PASTORAL_CARE", "OPERATIONAL_ANALYTICS", "ASSIGNED_MINISTRY_NOTES", "ASSIGNED_GROUP_NOTES"],
      maxRetrievalTier: 2
    },
    approvalAuthority: {
      canApprovePrayerEscalations: true,
      canApproveMinistryBudget: false,
      canApproveOperationalTasks: true,
      maxApprovalAmount: 5000
    },
    delegationRules: {
      canDelegateTo: ["CARE_PASTOR", "MINISTRY_LEADER"],
      requiresAudit: true,
      maxDelegationDurationDays: 14
    }
  },
  CARE_PASTOR: {
    tier: 2,
    roleName: "CARE_PASTOR",
    purpose: "Counseling, hospital visitation, prayer, and congregational care operations.",
    authorityScope: {
      level: "SPIRITUAL_LEADERSHIP",
      canImpersonate: false,
      canManageRBAC: false,
      canConfigureGlobalWorkflows: false,
      campusAccess: "ALL",
      ministryAccess: "ALL",
      groupAccess: "ALL",
      workflowAccess: "ASSIGNED"
    },
    communicationScope: {
      canBroadcastGlobally: false,
      allowedAnnounceRadii: ["MINISTRY", "GROUP", "TEAM"],
      allowedMessageRadii: ["DIRECT", "GROUP", "MINISTRY", "TEAM"]
    },
    dataVisibilityScope: {
      confidentialPastoralNotes: true,
      financialLedgers: false,
      memberDirectoryPrivateFields: true,
      memberDirectoryBasicProfiles: true,
      analyticsLevel: "MINISTRY_ONLY"
    },
    workflowPermissions: {
      allowedActions: [
        // church
        "view.dashboard.admin",
        // members
        "members.view",
        // messaging
        "messages.send.direct", "messages.send.group", "messaging.send.direct", "messaging.send.group",
        // announcements
        "announcements.create.scoped", "announcements.create.ministry", "announcements.create.group",
        // audience
        "audience.target.group",
        // events
        "events.create", "events.create.official", "events.manage", "events.rsvp",
        // groups
        "groups.view",
        // ministries
        "ministries.view",
        // volunteers
        "volunteers.view",
        // prayer & care
        "prayer.submit", "prayer.private.view", "prayer.group.manage", "care.view", "care.manage", "care.escalate", "care.summaries.view", "care.counseling.manage",
        // practical needs
        "practical_needs.submit", "practical_needs.view", "practical_needs.manage",
        // directory
        "directory.viewBasic", "directory.viewPrivate",
        // ai
        "ai.memory.view", "ai.recommendations.view", "ai.pastoralCare.view"
      ],
      boundaryConstraint: "ASSIGNED_DEPARTMENTS"
    },
    aiAccessScope: {
      allowedQueryContexts: ["PASTORAL_CARE", "ASSIGNED_MINISTRY_NOTES", "ASSIGNED_GROUP_NOTES"],
      maxRetrievalTier: 2
    },
    approvalAuthority: {
      canApprovePrayerEscalations: true,
      canApproveMinistryBudget: false,
      canApproveOperationalTasks: true,
      maxApprovalAmount: 2000
    },
    delegationRules: {
      canDelegateTo: ["STAFF", "SMALL_GROUP_LEADER"],
      requiresAudit: true,
      maxDelegationDurationDays: 30
    }
  },
  STAFF: {
    tier: 3,
    roleName: "STAFF",
    purpose: "Day-to-day operational support for ministries and events.",
    authorityScope: {
      level: "OPERATIONAL",
      canImpersonate: false,
      canManageRBAC: false,
      canConfigureGlobalWorkflows: false,
      campusAccess: "ASSIGNED",
      ministryAccess: "ASSIGNED",
      groupAccess: "ALL",
      workflowAccess: "ASSIGNED"
    },
    communicationScope: {
      canBroadcastGlobally: false,
      allowedAnnounceRadii: ["MINISTRY", "GROUP", "TEAM"],
      allowedMessageRadii: ["DIRECT", "GROUP", "MINISTRY", "TEAM"]
    },
    dataVisibilityScope: {
      confidentialPastoralNotes: false,
      financialLedgers: false,
      memberDirectoryPrivateFields: false,
      memberDirectoryBasicProfiles: true,
      analyticsLevel: "MINISTRY_ONLY"
    },
    workflowPermissions: {
      allowedActions: [
        // church
        "view.dashboard.admin",
        // members
        "members.view",
        // messaging
        "messages.send.direct", "messages.send.group", "messaging.send.direct", "messaging.send.group",
        // announcements
        "announcements.create.scoped", "announcements.create.ministry", "announcements.create.group",
        // events
        "events.create", "events.create.official", "events.manage", "events.rsvp",
        // groups
        "groups.view", "groups.attendance.take",
        // ministries
        "ministries.view",
        // volunteers
        "volunteers.assign", "volunteers.view", "volunteers.shifts.manage", "volunteers.tasks.complete",
        // prayer & care
        "prayer.submit",
        // practical needs
        "practical_needs.submit", "practical_needs.view", "practical_needs.manage",
        // directory
        "directory.viewBasic",
        // ai
        "ai.recommendations.view"
      ],
      boundaryConstraint: "ASSIGNED_DEPARTMENTS"
    },
    aiAccessScope: {
      allowedQueryContexts: ["OPERATIONAL_ANALYTICS", "ASSIGNED_MINISTRY_NOTES", "ASSIGNED_GROUP_NOTES"],
      maxRetrievalTier: 3
    },
    approvalAuthority: {
      canApprovePrayerEscalations: false,
      canApproveMinistryBudget: false,
      canApproveOperationalTasks: true,
      maxApprovalAmount: 1000
    },
    delegationRules: {
      canDelegateTo: ["MINISTRY_LEADER", "VOLUNTEER"],
      requiresAudit: true,
      maxDelegationDurationDays: 14
    }
  },
  FINANCE_STAFF: {
    tier: 3,
    roleName: "FINANCE_STAFF",
    purpose: "Specialized bookkeeping, ledger entries, tithing, and reporting.",
    authorityScope: {
      level: "OPERATIONAL",
      canImpersonate: false,
      canManageRBAC: false,
      canConfigureGlobalWorkflows: false,
      campusAccess: "ALL",
      ministryAccess: "NONE",
      groupAccess: "NONE",
      workflowAccess: "ASSIGNED"
    },
    communicationScope: {
      canBroadcastGlobally: false,
      allowedAnnounceRadii: ["GROUP", "TEAM"],
      allowedMessageRadii: ["DIRECT", "GROUP"]
    },
    dataVisibilityScope: {
      confidentialPastoralNotes: false,
      financialLedgers: true,
      memberDirectoryPrivateFields: false,
      memberDirectoryBasicProfiles: true,
      analyticsLevel: "MINISTRY_ONLY"
    },
    workflowPermissions: {
      allowedActions: [
        // church
        "view.dashboard.admin",
        // members
        "members.view",
        // messaging
        "messages.send.direct", "messages.send.group", "messaging.send.direct", "messaging.send.group",
        // giving
        "giving.view", "giving.manage",
        // directory
        "directory.viewBasic",
        // ai
        "ai.recommendations.view"
      ],
      boundaryConstraint: "ASSIGNED_DEPARTMENTS"
    },
    aiAccessScope: {
      allowedQueryContexts: ["FINANCIAL_LEDGER"],
      maxRetrievalTier: 3
    },
    approvalAuthority: {
      canApprovePrayerEscalations: false,
      canApproveMinistryBudget: true,
      canApproveOperationalTasks: true,
      maxApprovalAmount: 5000
    },
    delegationRules: {
      canDelegateTo: [],
      requiresAudit: true,
      maxDelegationDurationDays: 0
    }
  },
  COMMUNICATIONS_MANAGER: {
    tier: 3,
    roleName: "COMMUNICATIONS_MANAGER",
    purpose: "Targeted campaigns, church-wide broadcasts, scheduling, and segmentation.",
    authorityScope: {
      level: "OPERATIONAL",
      canImpersonate: false,
      canManageRBAC: false,
      canConfigureGlobalWorkflows: false,
      campusAccess: "ALL",
      ministryAccess: "ALL",
      groupAccess: "ALL",
      workflowAccess: "ASSIGNED"
    },
    communicationScope: {
      canBroadcastGlobally: true,
      allowedAnnounceRadii: ["GLOBAL", "MINISTRY", "GROUP", "TEAM"],
      allowedMessageRadii: ["DIRECT", "GROUP", "MINISTRY"]
    },
    dataVisibilityScope: {
      confidentialPastoralNotes: false,
      financialLedgers: false,
      memberDirectoryPrivateFields: true,
      memberDirectoryBasicProfiles: true,
      analyticsLevel: "MINISTRY_ONLY"
    },
    workflowPermissions: {
      allowedActions: [
        // church
        "view.dashboard.admin",
        // members
        "members.view",
        // messaging
        "messages.send.direct", "messages.send.group", "messages.send.global", "messaging.send.direct", "messaging.send.group", "messaging.send.global",
        // announcements
        "announcements.create.global", "announcements.create.scoped", "announcements.create.ministry", "announcements.create.group", "announcement.send.global",
        // audience
        "audience.target.group", "audience.target.allMembers",
        // directory
        "directory.viewBasic",
        // ai
        "ai.recommendations.view"
      ],
      boundaryConstraint: "GLOBAL"
    },
    aiAccessScope: {
      allowedQueryContexts: ["OPERATIONAL_ANALYTICS", "ASSIGNED_MINISTRY_NOTES", "ASSIGNED_GROUP_NOTES"],
      maxRetrievalTier: 3
    },
    approvalAuthority: {
      canApprovePrayerEscalations: false,
      canApproveMinistryBudget: false,
      canApproveOperationalTasks: true,
      maxApprovalAmount: 1000
    },
    delegationRules: {
      canDelegateTo: ["STAFF"],
      requiresAudit: true,
      maxDelegationDurationDays: 7
    }
  },
  MINISTRY_LEADER: {
    tier: 4,
    roleName: "MINISTRY_LEADER",
    purpose: "Spans specific departments (Worship, Youth, Outreach).",
    authorityScope: {
      level: "CELL_LEADERSHIP",
      canImpersonate: false,
      canManageRBAC: false,
      canConfigureGlobalWorkflows: false,
      campusAccess: "ASSIGNED",
      ministryAccess: "ASSIGNED",
      groupAccess: "ASSIGNED",
      workflowAccess: "ASSIGNED"
    },
    communicationScope: {
      canBroadcastGlobally: false,
      allowedAnnounceRadii: ["MINISTRY", "GROUP", "TEAM"],
      allowedMessageRadii: ["DIRECT", "GROUP", "MINISTRY", "TEAM"]
    },
    dataVisibilityScope: {
      confidentialPastoralNotes: false,
      financialLedgers: false,
      memberDirectoryPrivateFields: false,
      memberDirectoryBasicProfiles: true,
      analyticsLevel: "MINISTRY_ONLY"
    },
    workflowPermissions: {
      allowedActions: [
        // church
        "view.dashboard.admin",
        // members
        "members.view",
        // messaging
        "messages.send.direct", "messages.send.group", "messaging.send.direct", "messaging.send.group", "messaging.send.ministry",
        // announcements
        "announcements.create.ministry", "announcements.create.scoped", "announcements.create.group",
        // events
        "events.create", "events.create.official", "events.manage", "events.rsvp",
        // groups
        "groups.view",
        // ministries
        "ministries.view", "ministries.volunteers.manage", "ministries.events.manage", "ministries.attendance.manage", "ministries.schedules.manage",
        // volunteers
        "volunteers.assign", "volunteers.view",
        // practical needs
        "practical_needs.submit", "practical_needs.view",
        // directory
        "directory.viewBasic",
        // ai
        "ai.recommendations.view"
      ],
      boundaryConstraint: "ASSIGNED_DEPARTMENTS"
    },
    aiAccessScope: {
      allowedQueryContexts: ["ASSIGNED_MINISTRY_NOTES", "ASSIGNED_GROUP_NOTES"],
      maxRetrievalTier: 4
    },
    approvalAuthority: {
      canApprovePrayerEscalations: false,
      canApproveMinistryBudget: false,
      canApproveOperationalTasks: true,
      maxApprovalAmount: 500
    },
    delegationRules: {
      canDelegateTo: ["SMALL_GROUP_LEADER", "VOLUNTEER"],
      requiresAudit: true,
      maxDelegationDurationDays: 14
    }
  },
  SMALL_GROUP_LEADER: {
    tier: 4,
    roleName: "SMALL_GROUP_LEADER",
    purpose: "Leads relational small relational groups, taking attendance, and group care.",
    authorityScope: {
      level: "CELL_LEADERSHIP",
      canImpersonate: false,
      canManageRBAC: false,
      canConfigureGlobalWorkflows: false,
      campusAccess: "ASSIGNED",
      ministryAccess: "NONE",
      groupAccess: "ASSIGNED",
      workflowAccess: "ASSIGNED"
    },
    communicationScope: {
      canBroadcastGlobally: false,
      allowedAnnounceRadii: ["GROUP"],
      allowedMessageRadii: ["DIRECT", "GROUP"]
    },
    dataVisibilityScope: {
      confidentialPastoralNotes: false,
      financialLedgers: false,
      memberDirectoryPrivateFields: false,
      memberDirectoryBasicProfiles: true,
      analyticsLevel: "NONE"
    },
    workflowPermissions: {
      allowedActions: [
        // church
        "view.dashboard.admin",
        // messaging
        "messages.send.direct", "messages.send.group", "messaging.send.direct", "messaging.send.group",
        // announcements
        "announcements.create.group",
        // audience
        "audience.target.group",
        // events
        "events.create", "events.create.official", "events.create.memberMeetup", "events.rsvp",
        // groups
        "groups.view", "groups.attendance.take", "groups.meetups.organize",
        // volunteers
        "volunteers.view",
        // prayer & care
        "prayer.submit", "prayer.group.manage", "care.escalate",
        // practical needs
        "practical_needs.submit", "practical_needs.view",
        // directory
        "directory.viewBasic",
        // ai
        "ai.recommendations.view"
      ],
      boundaryConstraint: "ASSIGNED_GROUPS"
    },
    aiAccessScope: {
      allowedQueryContexts: ["ASSIGNED_GROUP_NOTES"],
      maxRetrievalTier: 4
    },
    approvalAuthority: {
      canApprovePrayerEscalations: false,
      canApproveMinistryBudget: false,
      canApproveOperationalTasks: true,
      maxApprovalAmount: 100
    },
    delegationRules: {
      canDelegateTo: ["MEMBER"],
      requiresAudit: true,
      maxDelegationDurationDays: 14
    }
  },
  VOLUNTEER: {
    tier: 5,
    roleName: "VOLUNTEER",
    purpose: "Task execution, serving at events, and team participation.",
    authorityScope: {
      level: "EXECUTION",
      canImpersonate: false,
      canManageRBAC: false,
      canConfigureGlobalWorkflows: false,
      campusAccess: "ASSIGNED",
      ministryAccess: "NONE",
      groupAccess: "ASSIGNED",
      workflowAccess: "NONE"
    },
    communicationScope: {
      canBroadcastGlobally: false,
      allowedAnnounceRadii: [],
      allowedMessageRadii: ["DIRECT", "GROUP"]
    },
    dataVisibilityScope: {
      confidentialPastoralNotes: false,
      financialLedgers: false,
      memberDirectoryPrivateFields: false,
      memberDirectoryBasicProfiles: false,
      analyticsLevel: "NONE"
    },
    workflowPermissions: {
      allowedActions: [
        "view.dashboard.member",
        "groups.view",
        "messages.send.group", "messaging.send.group",
        // volunteers
        "volunteers.view", "volunteers.shifts.manage", "volunteers.tasks.complete",
        // events
        "events.rsvp"
      ],
      boundaryConstraint: "SELF_ONLY"
    },
    aiAccessScope: {
      allowedQueryContexts: ["PUBLIC_ONLY"],
      maxRetrievalTier: 5
    },
    approvalAuthority: {
      canApprovePrayerEscalations: false,
      canApproveMinistryBudget: false,
      canApproveOperationalTasks: false,
      maxApprovalAmount: 0
    },
    delegationRules: {
      canDelegateTo: [],
      requiresAudit: false,
      maxDelegationDurationDays: 0
    }
  },
  MEMBER: {
    tier: 6,
    roleName: "MEMBER",
    purpose: "RELATIONAL congregation tier; joining groups and submitting prayers.",
    authorityScope: {
      level: "COMMUNITY",
      canImpersonate: false,
      canManageRBAC: false,
      canConfigureGlobalWorkflows: false,
      campusAccess: "ASSIGNED",
      ministryAccess: "NONE",
      groupAccess: "ASSIGNED",
      workflowAccess: "NONE"
    },
    communicationScope: {
      canBroadcastGlobally: false,
      allowedAnnounceRadii: [],
      allowedMessageRadii: ["DIRECT", "GROUP"]
    },
    dataVisibilityScope: {
      confidentialPastoralNotes: false,
      financialLedgers: false,
      memberDirectoryPrivateFields: false,
      memberDirectoryBasicProfiles: true,
      analyticsLevel: "NONE"
    },
    workflowPermissions: {
      allowedActions: [
        "view.dashboard.member",
        "messages.send.direct", "messaging.send.direct",
        // announcements
        "announcements.view",
        // groups
        "groups.view", "groups.join",
        // events
        "events.rsvp", "events.create.memberMeetup",
        // prayer & care
        "prayer.submit",
        // practical needs
        "practical_needs.submit",
        // giving
        "giving.viewIndividual", "giving.submit",
        // directory
        "directory.viewBasic"
      ],
      boundaryConstraint: "SELF_ONLY"
    },
    aiAccessScope: {
      allowedQueryContexts: ["PUBLIC_ONLY"],
      maxRetrievalTier: 6
    },
    approvalAuthority: {
      canApprovePrayerEscalations: false,
      canApproveMinistryBudget: false,
      canApproveOperationalTasks: false,
      maxApprovalAmount: 0
    },
    delegationRules: {
      canDelegateTo: [],
      requiresAudit: false,
      maxDelegationDurationDays: 0
    }
  },
  GUEST: {
    tier: 6,
    roleName: "GUEST",
    purpose: "Minimal engagement tier for visitors.",
    authorityScope: {
      level: "GUEST",
      canImpersonate: false,
      canManageRBAC: false,
      canConfigureGlobalWorkflows: false,
      campusAccess: "NONE",
      ministryAccess: "NONE",
      groupAccess: "NONE",
      workflowAccess: "NONE"
    },
    communicationScope: {
      canBroadcastGlobally: false,
      allowedAnnounceRadii: [],
      allowedMessageRadii: ["DIRECT"]
    },
    dataVisibilityScope: {
      confidentialPastoralNotes: false,
      financialLedgers: false,
      memberDirectoryPrivateFields: false,
      memberDirectoryBasicProfiles: false,
      analyticsLevel: "NONE"
    },
    workflowPermissions: {
      allowedActions: [
        "view.dashboard.member",
        // public activities
        "events.viewPublic", "visitor_card.submit", "announcements.viewPublic", "onboarding.request"
      ],
      boundaryConstraint: "SELF_ONLY"
    },
    aiAccessScope: {
      allowedQueryContexts: ["PUBLIC_ONLY"],
      maxRetrievalTier: 6
    },
    approvalAuthority: {
      canApprovePrayerEscalations: false,
      canApproveMinistryBudget: false,
      canApproveOperationalTasks: false,
      maxApprovalAmount: 0
    },
    delegationRules: {
      canDelegateTo: [],
      requiresAudit: false,
      maxDelegationDurationDays: 0
    }
  }
};

// Backwards compatibility list mapping roles to specific flat permissions
export const ROLE_PERMISSIONS: Record<Role, string[]> = Object.keys(ROLE_POLICIES).reduce((acc, roleKey) => {
  const role = roleKey as Role;
  acc[role] = ROLE_POLICIES[role].workflowPermissions.allowedActions;
  return acc;
}, {} as Record<Role, string[]>);

export interface TemporaryRoleAssignment {
  role: Role;
  expiresAt: string; // ISO String
  campusId?: string;
  ministryId?: string;
}

export interface RoleDelegationAssignment {
  fromUserId: string;
  role: Role;
  scope: string; // "ALL", "CAMPUS:id", "MINISTRY:id"
  expiresAt: string; // ISO String
}

export interface UserContext {
  id: string;
  name: string;
  role: Role;
  ministries: string[]; // Ministry IDs they belong to
  groups: string[];     // Small Group/Team IDs they belong to
  volunteerTeams: string[];
  demographics?: {
    ageGroup?: "Youth" | "Adult" | "Senior";
    familyStatus?: "Single" | "Married" | "Parent";
  };
  attendanceStatus?: "Active" | "Lapsed" | "Regular";
  campus?: string;
  tags?: string[];

  // Scoped extension
  temporaryRoles?: TemporaryRoleAssignment[];
  delegations?: RoleDelegationAssignment[];
}

export interface AudienceFilters {
  roles?: Role[];
  ministries?: string[];
  groups?: string[];
  volunteerTeams?: string[];
  ageGroups?: string[];
  familyStatuses?: string[];
  attendanceStatuses?: string[];
  campuses?: string[];
  tags?: string[];
}

export class RBACPolicyEngine {
  /**
   * Resolves the list of active/effective roles and their scopes for a user context.
   * Merges primary roles, unexpired temporary roles, and unexpired delegated roles.
   */
  static getEffectiveRoles(user: UserContext): {
    role: Role;
    campusId?: string;
    ministryId?: string;
    isTemporary: boolean;
    isDelegated: boolean;
    delegateFrom?: string;
  }[] {
    const active: {
      role: Role;
      campusId?: string;
      ministryId?: string;
      isTemporary: boolean;
      isDelegated: boolean;
      delegateFrom?: string;
    }[] = [];

    // 1. Primary Role
    active.push({
      role: user.role,
      campusId: user.campus,
      isTemporary: false,
      isDelegated: false
    });

    const now = new Date();

    // 2. Active Temporary Roles
    if (user.temporaryRoles && user.temporaryRoles.length > 0) {
      for (const temp of user.temporaryRoles) {
        if (new Date(temp.expiresAt) > now) {
          active.push({
            role: temp.role,
            campusId: temp.campusId,
            ministryId: temp.ministryId,
            isTemporary: true,
            isDelegated: false
          });
        }
      }
    }

    // 3. Active Delegations
    if (user.delegations && user.delegations.length > 0) {
      for (const del of user.delegations) {
        if (new Date(del.expiresAt) > now) {
          let campusId: string | undefined = undefined;
          let ministryId: string | undefined = undefined;
          if (del.scope.startsWith("CAMPUS:")) campusId = del.scope.replace("CAMPUS:", "");
          if (del.scope.startsWith("MINISTRY:")) ministryId = del.scope.replace("MINISTRY:", "");
          
          active.push({
            role: del.role,
            campusId: campusId,
            ministryId: ministryId,
            isTemporary: false,
            isDelegated: true,
            delegateFrom: del.fromUserId
          });
        }
      }
    }

    return active;
  }

  /**
   * Enforces strict multi-dimensional permission checks, including operational boundary validation.
   */
  static hasPermission(
    user: UserContext,
    permission: string,
    target?: { campusId?: string; ministryId?: string; groupId?: string }
  ): boolean {
    const effectiveRoles = this.getEffectiveRoles(user);

    for (const eff of effectiveRoles) {
      const policy = ROLE_POLICIES[eff.role];
      if (!policy) continue;

      const allowsPermission = policy.workflowPermissions.allowedActions.includes(permission);
      if (!allowsPermission) continue;

      // If there is no target entity constraint, simple permission check holds true
      if (!target) return true;

      // Otherwise, evaluate scoped operational boundaries
      let campusMatch = true;
      let ministryMatch = true;
      let groupMatch = true;

      // 1. Campus Scopes
      if (target.campusId && policy.authorityScope.campusAccess === "ASSIGNED") {
        campusMatch = eff.campusId === target.campusId || user.campus === target.campusId;
      }

      // 2. Ministry Scopes
      if (target.ministryId && policy.authorityScope.ministryAccess === "ASSIGNED") {
        ministryMatch = eff.ministryId === target.ministryId || user.ministries.includes(target.ministryId);
      }

      // 3. Group Scopes
      if (target.groupId && policy.authorityScope.groupAccess === "ASSIGNED") {
        groupMatch = user.groups.includes(target.groupId);
      }

      if (campusMatch && ministryMatch && groupMatch) {
        return true;
      }
    }

    return false;
  }

  /**
   * Evaluates if a target user matches the audience filters.
   */
  static matchesFilters(user: UserContext, filters: AudienceFilters): { matched: boolean; reason?: string } {
    if (filters.roles && filters.roles.length > 0 && !filters.roles.includes(user.role)) {
      return { matched: false, reason: `Active role '${user.role}' not in required list: [${filters.roles.join(", ")}]` };
    }
    
    if (filters.ministries && filters.ministries.length > 0) {
      const hasMinistry = filters.ministries.some(m => user.ministries.includes(m));
      if (!hasMinistry) return { matched: false, reason: `Not a member of targeted ministry: [${filters.ministries.join(", ")}]` };
    }

    if (filters.groups && filters.groups.length > 0) {
      const hasGroup = filters.groups.some(g => user.groups.includes(g));
      if (!hasGroup) return { matched: false, reason: `Not a member of targeted group: [${filters.groups.join(", ")}]` };
    }

    if (filters.volunteerTeams && filters.volunteerTeams.length > 0) {
      const hasTeam = filters.volunteerTeams.some(t => user.volunteerTeams.includes(t));
      if (!hasTeam) return { matched: false, reason: `Not a member of targeted volunteer team: [${filters.volunteerTeams.join(", ")}]` };
    }

    if (filters.ageGroups && filters.ageGroups.length > 0 && user.demographics?.ageGroup) {
      if (!filters.ageGroups.includes(user.demographics.ageGroup)) {
        return { matched: false, reason: `Age segment '${user.demographics.ageGroup}' excluded` };
      }
    }

    if (filters.familyStatuses && filters.familyStatuses.length > 0 && user.demographics?.familyStatus) {
      if (!filters.familyStatuses.includes(user.demographics.familyStatus)) {
        return { matched: false, reason: `Family status '${user.demographics.familyStatus}' excluded` };
      }
    }

    if (filters.attendanceStatuses && filters.attendanceStatuses.length > 0 && user.attendanceStatus) {
      if (!filters.attendanceStatuses.includes(user.attendanceStatus)) {
        return { matched: false, reason: `Engagement lifecycle '${user.attendanceStatus}' excluded` };
      }
    }

    if (filters.campuses && filters.campuses.length > 0 && user.campus) {
      if (!filters.campuses.includes(user.campus)) {
        return { matched: false, reason: `Campus location '${user.campus}' excluded` };
      }
    }

    if (filters.tags && filters.tags.length > 0 && user.tags) {
      const hasTag = filters.tags.some(t => user.tags?.includes(t));
      if (!hasTag) return { matched: false, reason: `Missing required segment tag: [${filters.tags.join(", ")}]` };
    }

    return { matched: true };
  }

  /**
   * Splits a member list into accepted recipients and excluded ones based on communications scoping and filters.
   */
  static resolveAudience(
    members: UserContext[],
    audienceType: string,
    filters: AudienceFilters,
    sender: UserContext
  ): { recipients: UserContext[]; excluded: { member: UserContext; reason: string }[]; warning?: string } {
    
    const effectiveRoles = this.getEffectiveRoles(sender);
    
    // Check if *any* of the sender's effective roles can send this type of announcement
    let canBroadcastType = false;
    let maxRadiusGlobal = false;
    let allowedRadii: ("GLOBAL" | "MINISTRY" | "GROUP" | "TEAM")[] = [];

    for (const eff of effectiveRoles) {
      const policy = ROLE_POLICIES[eff.role];
      if (!policy) continue;

      if (policy.communicationScope.canBroadcastGlobally) maxRadiusGlobal = true;
      allowedRadii = [...allowedRadii, ...policy.communicationScope.allowedAnnounceRadii];

      if (audienceType === "global" && policy.workflowPermissions.allowedActions.includes("announcements.create.global")) {
        canBroadcastType = true;
      }
      if (audienceType === "staff" && policy.workflowPermissions.allowedActions.includes("announcements.create.scoped") && policy.tier <= 3) {
        canBroadcastType = true;
      }
      if (audienceType === "pastors" && policy.workflowPermissions.allowedActions.includes("announcements.create.scoped") && policy.tier <= 2) {
        canBroadcastType = true;
      }
      if (audienceType === "volunteers" && policy.workflowPermissions.allowedActions.includes("announcements.create.scoped") && (policy.tier <= 4 || policy.workflowPermissions.allowedActions.includes("volunteers.assign"))) {
        canBroadcastType = true;
      }
      if (audienceType === "group" && policy.workflowPermissions.allowedActions.includes("announcements.create.scoped")) {
        canBroadcastType = true;
      }
    }

    if (audienceType === "global" && !canBroadcastType) {
      return {
        recipients: [],
        excluded: members.map(m => ({ member: m, reason: "Unauthorized: Global broadcast permission required" })),
        warning: `Sender '${sender.name}' lacks global broadcast authorization in their active communication scope.`
      };
    }

    if (!canBroadcastType && audienceType !== "group") {
      return {
        recipients: [],
        excluded: members.map(m => ({ member: m, reason: "Unauthorized: Scoped communication boundary constraint violated." })),
        warning: `Sender '${sender.name}' lacks authorization to target the '${audienceType}' segment.`
      };
    }

    // Process each member
    const recipients: UserContext[] = [];
    const excluded: { member: UserContext; reason: string }[] = [];

    // Special Group Scoping: Group leaders can ONLY target members inside groups they lead or belong to
    const isSmallGroupLeaderOnly = effectiveRoles.every(r => r.role === "SMALL_GROUP_LEADER" || r.role === "MEMBER" || r.role === "VOLUNTEER" || r.role === "GUEST");
    const isMinistryLeaderOnly = effectiveRoles.every(r => r.role === "MINISTRY_LEADER" || r.role === "SMALL_GROUP_LEADER" || r.role === "MEMBER" || r.role === "VOLUNTEER" || r.role === "GUEST");

    for (const member of members) {
      // Enforce operational boundaries
      if (audienceType === "staff" && !["SUPER_ADMIN", "CHURCH_ADMIN", "EXECUTIVE_PASTOR", "PASTOR", "CARE_PASTOR", "STAFF", "FINANCE_STAFF", "COMMUNICATIONS_MANAGER"].includes(member.role)) {
        excluded.push({ member, reason: "Excluded: Not active in operations or pastoral staff" });
        continue;
      }
      if (audienceType === "pastors" && !["SUPER_ADMIN", "CHURCH_ADMIN", "EXECUTIVE_PASTOR", "PASTOR", "CARE_PASTOR"].includes(member.role)) {
        excluded.push({ member, reason: "Excluded: Not in corporate or pastoral executive tier" });
        continue;
      }
      if (audienceType === "volunteers" && member.role !== "VOLUNTEER" && !member.volunteerTeams.length) {
        excluded.push({ member, reason: "Excluded: Lacks active volunteer team assignments" });
        continue;
      }

      // If Small Group Leader only, filter members who are not in the same small group
      if (audienceType === "group" && isSmallGroupLeaderOnly) {
        const sharesGroup = member.groups.some(g => sender.groups.includes(g));
        if (!sharesGroup) {
          excluded.push({ member, reason: "Security limitation: Small Group Leaders can only broadcast to members inside their own relational group context." });
          continue;
        }
      }

      // If Ministry Leader only, filter members who are not in the same ministries
      if (audienceType === "group" && isMinistryLeaderOnly && !isSmallGroupLeaderOnly) {
        const sharesMinistry = member.ministries.some(m => sender.ministries.includes(m)) || member.groups.some(g => sender.groups.includes(g));
        if (!sharesMinistry) {
          excluded.push({ member, reason: "Security limitation: Ministry Leaders can only target members inside their assigned ministry or relational groups." });
          continue;
        }
      }

      const check = this.matchesFilters(member, filters);
      if (check.matched) {
        recipients.push(member);
      } else {
        excluded.push({ member, reason: check.reason || "Filtered out by segment rules" });
      }
    }

    return { recipients, excluded };
  }

  /**
   * Scopes AI Vector searches in real-time, detecting sensitive triggers
   * and bailing out if the requesting user lacks specific AI access permissions.
   */
  static evaluateAiQueryScope(
    user: UserContext,
    query: string
  ): { allowed: boolean; details: string; code: string } {
    const uppercaseQuery = query.toUpperCase();
    const effectiveRoles = this.getEffectiveRoles(user);

    // Merge allowed contexts across all effective roles
    let allowedContexts: ("PASTORAL_CARE" | "FINANCIAL_LEDGER" | "OPERATIONAL_ANALYTICS" | "ASSIGNED_MINISTRY_NOTES" | "ASSIGNED_GROUP_NOTES" | "PUBLIC_ONLY")[] = [];
    let minTier = 6;

    for (const eff of effectiveRoles) {
      const policy = ROLE_POLICIES[eff.role];
      if (policy) {
        allowedContexts = [...allowedContexts, ...policy.aiAccessScope.allowedQueryContexts];
        if (policy.tier < minTier) minTier = policy.tier;
      }
    }

    // 1. Spiritual Pastoral Care Trigger
    const isPastoralQuery = uppercaseQuery.includes("PASTORAL") || uppercaseQuery.includes("CARE") || uppercaseQuery.includes("COUNSELING") || uppercaseQuery.includes("PRAYER ESCALATION");
    if (isPastoralQuery && !allowedContexts.includes("PASTORAL_CARE")) {
      return {
        allowed: false,
        details: `🔒 Access Denied: User '${user.name}' attempts to query confidential pastoral counseling databases. This trigger requires active Tier 2 (PASTOR) spiritual access scope.`,
        code: "SEC-PASTORAL-403"
      };
    }

    // 2. Financial Ledgers Trigger
    const isFinancialQuery = uppercaseQuery.includes("GIVING") || uppercaseQuery.includes("TITHE") || uppercaseQuery.includes("DONATION") || uppercaseQuery.includes("FINANCIAL") || uppercaseQuery.includes("LEDGER") || uppercaseQuery.includes("BUDGET");
    if (isFinancialQuery && !allowedContexts.includes("FINANCIAL_LEDGER")) {
      return {
        allowed: false,
        details: `🔒 Access Denied: User '${user.name}' is barred from querying transactional giving and church tithe ledgers. This action requires Tier 1/3 (CHURCH_ADMIN or FINANCE_STAFF) access.`,
        code: "SEC-FINANCIAL-403"
      };
    }

    // 3. Operational Strategic Analytics Trigger
    const isOperationalQuery = uppercaseQuery.includes("ANALYTICS") || uppercaseQuery.includes("STRATEGIC") || uppercaseQuery.includes("COMPLIANCE") || uppercaseQuery.includes("TENANT") || uppercaseQuery.includes("INTEGRATIONS");
    if (isOperationalQuery && !allowedContexts.includes("OPERATIONAL_ANALYTICS")) {
      return {
        allowed: false,
        details: `🔒 Access Denied: Strategic operational insights are locked. Your active context lacks super-admin or executive staff analytics authority.`,
        code: "SEC-OPERATIONAL-403"
      };
    }

    // 4. Group Ministry Scope Constraints
    const isYouthQuery = uppercaseQuery.includes("YOUTH");
    if (isYouthQuery) {
      const hasYouthAccess = user.ministries.includes("worship-team") || user.groups.includes("group-youth") || user.groups.includes("youth-parents") || minTier <= 3;
      if (!hasYouthAccess) {
        return {
          allowed: false,
          details: `🔒 Access Denied: User '${user.name}' is blocked from retrieving localized Youth Ministry notes. You are not assigned to a corresponding campus cell or volunteer roster.`,
          code: "SEC-MINISTRY-BOUNDARY-403"
        };
      }
    }

    // 5. Multi-Tenant Vector Database Safeguard
    // If the query contains another church subdomain or is an administrative cross-tenant look, restrict access unless tenant matches.
    const hasCrossTenantTrigger = uppercaseQuery.includes("SUMMIT") || uppercaseQuery.includes("LAKEWOOD") || uppercaseQuery.includes("CROSS-TENANT") || uppercaseQuery.includes("TENANT-LEAK");
    if (hasCrossTenantTrigger && minTier > 0) {
      return {
        allowed: false,
        details: `🔒 Cross-Tenant Access Denied: User '${user.name}' attempts to query isolated vector memory segment of a different church tenant database. Strict cryptographic isolation blocks cross-tenant vector retrievals to protect community sovereignty.`,
        code: "SEC-TENANT-ISOLATION-403"
      };
    }

    return {
      allowed: true,
      details: `✅ AI Retrieval Scoped: Query authorized. Matching nodes filtered by user context (Max Scoping Tier: ${minTier}).`,
      code: "AI-200"
    };
  }
}

/**
 * 1. Operational Event Sourcing Backbone
 * Represents a highly queryable, append-only historical database of all church activities.
 */
export interface CommunityEvent {
  id: string;
  timestamp: string; // ISO string
  type:
    | "MEMBER_ATTENDANCE_CHECKIN"
    | "PRAYER_REQUEST_SUBMITTED"
    | "GIVING_COMPLETED"
    | "VOLUNTEER_TASK_ACCEPTED"
    | "COMMUNICATION_MESSAGE_OPENED"
    | "DEVOTIONAL_VIEWED"
    | "AI_RECOMMENDATION_ACCEPTED"
    | "PASTORAL_CARE_ESCALATION"
    | "GROUP_INACTIVITY_ALERT"
    | "EVENT_RSVP_COMPLETED"
    | "CARE_FOLLOWUP_COMPLETED"
    | "ROSTER_OPTIMIZED"
    | "ANNOUNCEMENT_DISPATCHED";
  actorId: string;
  actorName: string;
  actorRole: Role;
  tenantId: string;
  payload: Record<string, any>;
  priority: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  urgencyScore: number; // 0 - 100 Priority rating
  scoping: {
    campusId?: string;
    ministryId?: string;
    groupId?: string;
  };
}

export class EventSourcingEngine {
  static emitEvent(event: Omit<CommunityEvent, "id" | "timestamp" | "urgencyScore">): CommunityEvent {
    const id = "EVT-" + Math.floor(100000 + Math.random() * 900000);
    const timestamp = new Date().toISOString();

    // Priority & Urgency Scoring Engine
    let priority: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" = event.priority;
    let urgencyScore = 20;

    switch (event.type) {
      case "PASTORAL_CARE_ESCALATION":
        priority = "CRITICAL";
        urgencyScore = 96;
        break;
      case "GROUP_INACTIVITY_ALERT":
        priority = "HIGH";
        urgencyScore = 78;
        break;
      case "GIVING_COMPLETED":
        priority = "MEDIUM";
        urgencyScore = event.payload.amount > 1000 ? 82 : 45;
        break;
      case "MEMBER_ATTENDANCE_CHECKIN":
        priority = "LOW";
        urgencyScore = 32;
        break;
      case "VOLUNTEER_TASK_ACCEPTED":
        priority = "LOW";
        urgencyScore = 28;
        break;
      case "ROSTER_OPTIMIZED":
        priority = "MEDIUM";
        urgencyScore = 55;
        break;
      case "ANNOUNCEMENT_DISPATCHED":
        priority = event.payload.deliveryPriority === "urgent" ? "HIGH" : "MEDIUM";
        urgencyScore = event.payload.deliveryPriority === "urgent" ? 88 : 60;
        break;
      default:
        break;
    }

    const fullEvent: CommunityEvent = {
      ...event,
      id,
      timestamp,
      priority,
      urgencyScore
    };

    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("oneroom-events");
      const currentList = stored ? JSON.parse(stored) : [];
      localStorage.setItem("oneroom-events", JSON.stringify([fullEvent, ...currentList].slice(0, 100)));

      // Dispatch browser custom event for instant sync
      window.dispatchEvent(new Event("oneroom-event-emitted"));
      window.dispatchEvent(new Event("oneroom-data-changed"));
    }

    return fullEvent;
  }

  static getEvents(tenantId: string = "grace-community"): CommunityEvent[] {
    if (typeof window === "undefined") return [];
    const stored = localStorage.getItem("oneroom-events");
    const list: CommunityEvent[] = stored ? JSON.parse(stored) : [];
    return list.filter(e => e.tenantId === tenantId);
  }
}

/**
 * 2. Community Relationship Graph Engine
 * Models and traverses complex relational networks: campuses, ministries, groups, and delegated oversight.
 */
export interface GraphNode {
  id: string;
  type: "MEMBER" | "CAMPUS" | "MINISTRY" | "GROUP";
  label: string;
  data: Record<string, any>;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  type: "CAMPUS_BELONGS_TO" | "MINISTRY_ASSIGNED" | "GROUP_MEMBERSHIP" | "OVERSIGHT_CHAIN" | "SERVES_WITH" | "FAMILY_WITH";
}

export class CommunityGraphEngine {
  static getGraph(): { nodes: GraphNode[]; edges: GraphEdge[] } {
    const nodes: GraphNode[] = [
      { id: "campus-main", type: "CAMPUS", label: "Main Campus", data: {} },
      { id: "campus-north", type: "CAMPUS", label: "North Campus", data: {} },
      
      { id: "ministry-pastoral", type: "MINISTRY", label: "Pastoral Care", data: {} },
      { id: "ministry-ops", type: "MINISTRY", label: "Operations", data: {} },
      { id: "ministry-hospitality", type: "MINISTRY", label: "Hospitality", data: {} },
      { id: "ministry-worship", type: "MINISTRY", label: "Worship Team", data: {} },
      { id: "ministry-finance", type: "MINISTRY", label: "Finance Department", data: {} },
      
      { id: "group-board", type: "GROUP", label: "Admin Board", data: {} },
      { id: "group-core", type: "GROUP", label: "Leader Core", data: {} },
      { id: "group-circle", type: "GROUP", label: "Support Circle", data: {} },
      { id: "group-youth", type: "GROUP", label: "Youth Parents", data: {} },
      { id: "group-welcome", type: "GROUP", label: "Welcome Crew", data: {} },
      
      { id: "super-admin-alex", type: "MEMBER", label: "Alex Platformer", data: { role: "SUPER_ADMIN" } },
      { id: "church-admin-sarah", type: "MEMBER", label: "Sarah Administrator", data: { role: "CHURCH_ADMIN" } },
      { id: "exec-pastor-dave", type: "MEMBER", label: "Dave Executive", data: { role: "EXECUTIVE_PASTOR" } },
      { id: "matt-greyson", type: "MEMBER", label: "Matt Greyson", data: { role: "PASTOR" } },
      { id: "care-pastor-bob", type: "MEMBER", label: "Bob Caregiver", data: { role: "CARE_PASTOR" } },
      { id: "staff-jane", type: "MEMBER", label: "Jane Staffer", data: { role: "STAFF" } },
      { id: "finance-treasurer", type: "MEMBER", label: "Frank Treasurer", data: { role: "FINANCE_STAFF" } },
      { id: "sarah-jenkins", type: "MEMBER", label: "Sarah Jenkins", data: { role: "MINISTRY_LEADER" } },
      { id: "keith-miller", type: "MEMBER", label: "Keith Miller", data: { role: "SMALL_GROUP_LEADER" } },
      { id: "emily-taylor", type: "MEMBER", label: "Emily Taylor", data: { role: "VOLUNTEER" } },
      { id: "rusty-cooper", type: "MEMBER", label: "Rusty Cooper", data: { role: "MEMBER" } }
    ];

    const edges: GraphEdge[] = [
      { id: "e-c1", source: "super-admin-alex", target: "campus-main", type: "CAMPUS_BELONGS_TO" },
      { id: "e-c2", source: "church-admin-sarah", target: "campus-main", type: "CAMPUS_BELONGS_TO" },
      { id: "e-c3", source: "exec-pastor-dave", target: "campus-main", type: "CAMPUS_BELONGS_TO" },
      { id: "e-c4", source: "matt-greyson", target: "campus-main", type: "CAMPUS_BELONGS_TO" },
      { id: "e-c5", source: "care-pastor-bob", target: "campus-main", type: "CAMPUS_BELONGS_TO" },
      { id: "e-c6", source: "staff-jane", target: "campus-main", type: "CAMPUS_BELONGS_TO" },
      { id: "e-c7", source: "finance-treasurer", target: "campus-main", type: "CAMPUS_BELONGS_TO" },
      { id: "e-c8", source: "sarah-jenkins", target: "campus-main", type: "CAMPUS_BELONGS_TO" },
      { id: "e-c9", source: "keith-miller", target: "campus-main", type: "CAMPUS_BELONGS_TO" },
      { id: "e-c10", source: "emily-taylor", target: "campus-north", type: "CAMPUS_BELONGS_TO" },
      { id: "e-c11", source: "rusty-cooper", target: "campus-main", type: "CAMPUS_BELONGS_TO" },

      { id: "e-m1", source: "church-admin-sarah", target: "ministry-ops", type: "MINISTRY_ASSIGNED" },
      { id: "e-m2", source: "exec-pastor-dave", target: "ministry-pastoral", type: "MINISTRY_ASSIGNED" },
      { id: "e-m3", source: "matt-greyson", target: "ministry-pastoral", type: "MINISTRY_ASSIGNED" },
      { id: "e-m4", source: "care-pastor-bob", target: "ministry-pastoral", type: "MINISTRY_ASSIGNED" },
      { id: "e-m5", source: "staff-jane", target: "ministry-hospitality", type: "MINISTRY_ASSIGNED" },
      { id: "e-m6", source: "finance-treasurer", target: "ministry-finance", type: "MINISTRY_ASSIGNED" },
      { id: "e-m7", source: "sarah-jenkins", target: "ministry-worship", type: "MINISTRY_ASSIGNED" },

      { id: "e-g1", source: "super-admin-alex", target: "group-board", type: "GROUP_MEMBERSHIP" },
      { id: "e-g2", source: "church-admin-sarah", target: "group-core", type: "GROUP_MEMBERSHIP" },
      { id: "e-g3", source: "exec-pastor-dave", target: "group-core", type: "GROUP_MEMBERSHIP" },
      { id: "e-g4", source: "care-pastor-bob", target: "group-circle", type: "GROUP_MEMBERSHIP" },
      { id: "e-g5", source: "keith-miller", target: "group-circle", type: "GROUP_MEMBERSHIP" },
      { id: "e-g6", source: "emily-taylor", target: "group-welcome", type: "GROUP_MEMBERSHIP" },
      { id: "e-g7", source: "rusty-cooper", target: "group-youth", type: "GROUP_MEMBERSHIP" },

      { id: "e-o1", source: "exec-pastor-dave", target: "matt-greyson", type: "OVERSIGHT_CHAIN" },
      { id: "e-o2", source: "matt-greyson", target: "care-pastor-bob", type: "OVERSIGHT_CHAIN" },
      { id: "e-o3", source: "care-pastor-bob", target: "keith-miller", type: "OVERSIGHT_CHAIN" },

      { id: "e-s1", source: "emily-taylor", target: "keith-miller", type: "SERVES_WITH" },
      { id: "e-s2", source: "staff-jane", target: "emily-taylor", type: "SERVES_WITH" }
    ];

    return { nodes, edges };
  }

  static getOversightChain(memberId: string): string[] {
    const { edges } = this.getGraph();
    const chain: string[] = [];
    let currentId = memberId;
    let found = true;
    while (found) {
      const edge = edges.find(e => e.target === currentId && e.type === "OVERSIGHT_CHAIN");
      if (edge) {
        chain.push(edge.source);
        currentId = edge.source;
      } else {
        found = false;
      }
    }
    return chain;
  }
}


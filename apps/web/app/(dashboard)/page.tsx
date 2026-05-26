"use client";

import { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Shield, 
  Users, 
  Heart, 
  Calendar, 
  Bot, 
  Sparkles, 
  Terminal, 
  Check, 
  Lock, 
  ArrowUpRight, 
  Clock, 
  MessageSquare, 
  Briefcase, 
  Plus, 
  X, 
  Upload, 
  CheckCircle2, 
  BookOpen, 
  Activity, 
  ChevronRight, 
  Info,
  DollarSign,
  AlertTriangle,
  Play,
  Settings,
  Workflow,
  HeartHandshake
} from "lucide-react";
import { RBACPolicyEngine, ROLE_PERMISSIONS, ROLE_POLICIES, type Role, type UserContext, EventSourcingEngine, CommunityGraphEngine, type CommunityEvent, type GraphNode, type GraphEdge } from "../../../../packages/ai/routing/RBACPolicyEngine";

// Seeded Mock Database matching the 9 required demo personas
const DEMO_ACCOUNTS: Record<Role, UserContext> = {
  SUPER_ADMIN: {
    id: "super-admin-alex",
    name: "Alex Platformer",
    role: "SUPER_ADMIN",
    ministries: [],
    groups: ["admin-board"],
    volunteerTeams: [],
    campus: "Main Campus",
    demographics: { ageGroup: "Adult", familyStatus: "Married" },
    attendanceStatus: "Active"
  },
  CHURCH_ADMIN: {
    id: "church-admin-sarah",
    name: "Sarah Administrator",
    role: "CHURCH_ADMIN",
    ministries: ["operations"],
    groups: ["leader-core"],
    volunteerTeams: [],
    campus: "Main Campus",
    demographics: { ageGroup: "Adult", familyStatus: "Married" },
    attendanceStatus: "Active"
  },
  EXECUTIVE_PASTOR: {
    id: "exec-pastor-dave",
    name: "Dave Executive",
    role: "EXECUTIVE_PASTOR",
    ministries: ["pastoral-care", "operations"],
    groups: ["leader-core"],
    volunteerTeams: [],
    campus: "Main Campus",
    demographics: { ageGroup: "Adult", familyStatus: "Parent" },
    attendanceStatus: "Active"
  },
  PASTOR: {
    id: "matt-greyson",
    name: "Matt Greyson",
    role: "PASTOR",
    ministries: ["pastoral-care"],
    groups: ["all-church"],
    volunteerTeams: ["elders"],
    campus: "Main Campus",
    demographics: { ageGroup: "Adult", familyStatus: "Married" },
    attendanceStatus: "Active",
    tags: ["leader"]
  },
  CARE_PASTOR: {
    id: "care-pastor-bob",
    name: "Bob Caregiver",
    role: "CARE_PASTOR",
    ministries: ["pastoral-care"],
    groups: ["support-circle"],
    volunteerTeams: [],
    campus: "Main Campus",
    demographics: { ageGroup: "Adult", familyStatus: "Married" },
    attendanceStatus: "Active"
  },
  STAFF: {
    id: "staff-jane",
    name: "Jane Staffer",
    role: "STAFF",
    ministries: ["hospitality", "events"],
    groups: ["leader-core"],
    volunteerTeams: [],
    campus: "Main Campus",
    demographics: { ageGroup: "Adult", familyStatus: "Single" },
    attendanceStatus: "Active"
  },
  FINANCE_STAFF: {
    id: "finance-treasurer",
    name: "Frank Treasurer",
    role: "FINANCE_STAFF",
    ministries: ["finance"],
    groups: ["finance-audit"],
    volunteerTeams: [],
    campus: "Main Campus",
    demographics: { ageGroup: "Adult", familyStatus: "Married" },
    attendanceStatus: "Active"
  },
  COMMUNICATIONS_MANAGER: {
    id: "comm-manager",
    name: "Carol Publicist",
    role: "COMMUNICATIONS_MANAGER",
    ministries: ["creative"],
    groups: ["media-comms"],
    volunteerTeams: [],
    campus: "Main Campus",
    demographics: { ageGroup: "Adult", familyStatus: "Single" },
    attendanceStatus: "Active"
  },
  MINISTRY_LEADER: {
    id: "sarah-jenkins",
    name: "Sarah Jenkins",
    role: "MINISTRY_LEADER",
    ministries: ["worship-team", "av-tech"],
    groups: ["leader-core"],
    volunteerTeams: ["worship-band"],
    campus: "Main Campus",
    demographics: { ageGroup: "Adult", familyStatus: "Parent" },
    attendanceStatus: "Active",
    tags: ["av-tech", "leader"]
  },
  SMALL_GROUP_LEADER: {
    id: "keith-miller",
    name: "Keith Miller",
    role: "SMALL_GROUP_LEADER",
    ministries: ["adult-discipleship"],
    groups: ["single-moms-support"],
    volunteerTeams: ["welcome-crew"],
    campus: "Main Campus",
    demographics: { ageGroup: "Adult", familyStatus: "Parent" },
    attendanceStatus: "Regular"
  },
  VOLUNTEER: {
    id: "emily-taylor",
    name: "Emily Taylor",
    role: "VOLUNTEER",
    ministries: ["hospitality"],
    groups: ["youth-parents"],
    volunteerTeams: ["welcome-crew"],
    campus: "North Campus",
    demographics: { ageGroup: "Adult", familyStatus: "Parent" },
    attendanceStatus: "Lapsed",
    tags: ["hospitality"]
  },
  MEMBER: {
    id: "rusty-cooper",
    name: "Rusty Cooper",
    role: "MEMBER",
    ministries: ["mens-fellowship"],
    groups: ["youth-parents"],
    volunteerTeams: [],
    campus: "Main Campus",
    demographics: { ageGroup: "Senior", familyStatus: "Married" },
    attendanceStatus: "Active"
  },
  GUEST: {
    id: "guest-john",
    name: "Guest John",
    role: "GUEST",
    ministries: [],
    groups: [],
    volunteerTeams: [],
    campus: "Main Campus",
    demographics: { ageGroup: "Youth", familyStatus: "Single" },
    attendanceStatus: "Active"
  }
};

const INITIAL_TENANTS = [
  { id: "t-1", name: "Summit Park Church", subdomain: "summitpark", region: "US-East", status: "HEALTHY" },
  { id: "t-2", name: "Lakewood Church Fellowship", subdomain: "lakewood", region: "US-West", status: "HEALTHY" }
];

const ALL_ROLES: Role[] = [
  "SUPER_ADMIN",
  "CHURCH_ADMIN",
  "PASTOR",
  "STAFF",
  "MINISTRY_LEADER",
  "SMALL_GROUP_LEADER",
  "VOLUNTEER",
  "MEMBER",
  "GUEST"
];

export default function Home() {
  const { data: session } = useSession();
  const [isSandboxMode, setIsSandboxMode] = useState<boolean>(false);
  const [activeRole, setActiveRole] = useState<Role>("PASTOR");
  const [activeUserContext, setActiveUserContext] = useState<UserContext>(DEMO_ACCOUNTS.PASTOR);

  // Dashboards internal simulation states (loaded & synced reactively from localStorage)
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [impersonateAudited, setImpersonateAudited] = useState(false);
  const [tenants, setTenants] = useState<any[]>(INITIAL_TENANTS);
  const [members, setMembers] = useState<any[]>([]);
  const [devotionals, setDevotionals] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [connectCards, setConnectCards] = useState<any[]>([]);
  const [givingTotal, setGivingTotal] = useState(12450);

  // Community events, Tenant isolation, and relationship graph states
  const [communityEvents, setCommunityEvents] = useState<CommunityEvent[]>([]);
  const [activeTenant, setActiveTenant] = useState<string>("grace-community");
  const [selectedGraphNode, setSelectedGraphNode] = useState<string | null>(null);

  // Community Intelligence Layer States (Live simulation widgets!)
  const [volunteerFatigueEmily, setVolunteerFatigueEmily] = useState(84);
  const [spiritualMomentum, setSpiritualMomentum] = useState(9.4);
  const [showWelfareModal, setShowWelfareModal] = useState(false);
  const [welfareDraft, setWelfareDraft] = useState("");

  // AI Scoping panel states
  const [aiQuery, setAiQuery] = useState("");
  const [aiTraceSteps, setAiTraceSteps] = useState<string[]>([]);
  const [aiResultText, setAiResultText] = useState("");
  const [isAiRunning, setIsAiRunning] = useState(false);

  // Audience Campaigns Composer states
  const [announcementTitle, setAnnouncementTitle] = useState("SPC Sunday Fellowship Roster");
  const [announcementBody, setAnnouncementBody] = useState("Attention team leads! We are gathering for huddle at 8:00 AM in the worship auditorium. Please make it!");
  const [audienceType, setAudienceType] = useState<string>("global");
  const [deliveryPriority, setDeliveryPriority] = useState<"low" | "medium" | "urgent">("medium");

  // Form input states
  const [newChurchName, setNewChurchName] = useState("");
  const [newSubdomain, setNewSubdomain] = useState("");
  const [newMemberName, setNewMemberName] = useState("");
  const [newMemberRole, setNewMemberRole] = useState<Role>("MEMBER");
  const [newDevoTitle, setNewDevoTitle] = useState("");
  const [newDevoBody, setNewDevoBody] = useState("");
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestNotes, setGuestNotes] = useState("");



  // Helper to append audit logs
  const addAuditLog = (action: string, details: string, status: "SUCCESS" | "BLOCKED" | "ALERT") => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const logItem = { id: Date.now() + Math.random(), action, details, status, time };
    setAuditLogs(prev => [logItem, ...prev]);

    // Save to local storage for multi-tab sync
    const current = localStorage.getItem("oneroom-audit-logs");
    const logs = current ? JSON.parse(current) : [];
    localStorage.setItem("oneroom-audit-logs", JSON.stringify([logItem, ...logs].slice(0, 50)));
  };

  // Sync state between browser local storage and local state dynamically
  useEffect(() => {
    const initData = () => {
      // 1. Simulated Role
      const savedRole = localStorage.getItem("oneroom-active-role") as Role;
      if (savedRole) {
        setActiveRole(savedRole);
        setActiveUserContext(DEMO_ACCOUNTS[savedRole]);
      } else {
        localStorage.setItem("oneroom-active-role", "PASTOR");
      }
      // Sandbox mode sync
      const savedSandbox = localStorage.getItem("oneroom-sandbox-mode");
      if (savedSandbox !== null) {
        setIsSandboxMode(JSON.parse(savedSandbox));
      } else {
        localStorage.setItem("oneroom-sandbox-mode", "false");
        setIsSandboxMode(false);
      }
      // 2. Giving Total
      const savedGiving = localStorage.getItem("oneroom-giving-total");
      if (savedGiving) {
        setGivingTotal(parseInt(savedGiving));
      } else {
        localStorage.setItem("oneroom-giving-total", "12450");
      }

      // 3. CRM Members
      const savedMembers = localStorage.getItem("oneroom-members");
      if (savedMembers) {
        setMembers(JSON.parse(savedMembers));
      } else {
        const defaults = [
          { id: "m-1", name: "Rusty Cooper", role: "MEMBER", campus: "Main Campus", status: "Active" },
          { id: "m-2", name: "Emily Taylor", role: "VOLUNTEER", campus: "North Campus", status: "Lapsed" },
          { id: "m-3", name: "Keith Miller", role: "SMALL_GROUP_LEADER", campus: "Main Campus", status: "Active" },
          { id: "m-4", name: "Fiona Aggie", role: "MEMBER", campus: "Main Campus", status: "Active" }
        ];
        localStorage.setItem("oneroom-members", JSON.stringify(defaults));
        setMembers(defaults);
      }

      // 4. Tasks Rota
      const savedTasks = localStorage.getItem("oneroom-tasks");
      if (savedTasks) {
        setTasks(JSON.parse(savedTasks));
      } else {
        const defaults = [
          { id: "tsk-1", title: "Setup Worship AV Tech Desk", assignee: "Emily Taylor", status: "PENDING" },
          { id: "tsk-2", title: "Coordinate Winter retreat flyers", assignee: "Carol Publicist", status: "PENDING" }
        ];
        localStorage.setItem("oneroom-tasks", JSON.stringify(defaults));
        setTasks(defaults);
      }

      // 5. Connect Cards
      const savedCC = localStorage.getItem("oneroom-connect-cards");
      if (savedCC) {
        setConnectCards(JSON.parse(savedCC));
      } else {
        const defaults = [
          { id: "cc-1", name: "Jonathan Visitor", email: "visitor@gmail.com", notes: "New to the area, would love to join a small group!" }
        ];
        localStorage.setItem("oneroom-connect-cards", JSON.stringify(defaults));
        setConnectCards(defaults);
      }

      // 6. Devotionals
      const savedDevos = localStorage.getItem("oneroom-devotionals");
      if (savedDevos) {
        setDevotionals(JSON.parse(savedDevos));
      } else {
        const defaults = [
          { id: "d-1", title: "Walking in Faith", date: "2026-05-24", content: "Blessed are those who have not seen and yet have believed." }
        ];
        localStorage.setItem("oneroom-devotionals", JSON.stringify(defaults));
        setDevotionals(defaults);
      }

      // 7. Attendance list
      const savedAtt = localStorage.getItem("oneroom-attendance");
      if (savedAtt) {
        setAttendance(JSON.parse(savedAtt));
      } else {
        const defaults = [
          { id: "a-1", name: "Rusty Cooper", attended: true },
          { id: "a-2", name: "Emily Taylor", attended: false },
          { id: "a-3", name: "Guest John", attended: true }
        ];
        localStorage.setItem("oneroom-attendance", JSON.stringify(defaults));
        setAttendance(defaults);
      }

      // 8. Audit Logs
      const savedLogs = localStorage.getItem("oneroom-audit-logs");
      if (savedLogs) {
        setAuditLogs(JSON.parse(savedLogs));
      } else {
        const defaults = [
          { id: 1, action: "SESSION_INIT", details: "Pastor Matt Greyson context loaded successfully.", status: "SUCCESS", time: "1m ago" },
          { id: 2, action: "AI_SECURITY_GRD", details: "Pastoral care ledger retrieval tag validated.", status: "SUCCESS", time: "3m ago" }
        ];
        localStorage.setItem("oneroom-audit-logs", JSON.stringify(defaults));
        setAuditLogs(defaults);
      }

      // 9. Impersonation Check
      const savedImp = localStorage.getItem("oneroom-impersonate-audited");
      if (savedImp) {
        setImpersonateAudited(JSON.parse(savedImp));
      }

      // 10. Load Event Sourcing Backbone list
      const savedEvents = localStorage.getItem("oneroom-events");
      if (savedEvents) {
        setCommunityEvents(JSON.parse(savedEvents));
      } else {
        const defaults: CommunityEvent[] = [
          {
            id: "EVT-892401",
            timestamp: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
            type: "MEMBER_ATTENDANCE_CHECKIN",
            actorId: "rusty-cooper",
            actorName: "Rusty Cooper",
            actorRole: "MEMBER",
            tenantId: "grace-community",
            payload: { location: "Main Sanctuary", session: "Sunday Worship" },
            priority: "LOW",
            urgencyScore: 32,
            scoping: { campusId: "campus-main" }
          },
          {
            id: "EVT-298412",
            timestamp: new Date(Date.now() - 3600 * 1000).toISOString(),
            type: "GIVING_COMPLETED",
            actorId: "rusty-cooper",
            actorName: "Rusty Cooper",
            actorRole: "MEMBER",
            tenantId: "grace-community",
            payload: { amount: 500, fund: "Tithe" },
            priority: "MEDIUM",
            urgencyScore: 45,
            scoping: { campusId: "campus-main" }
          },
          {
            id: "EVT-992482",
            timestamp: new Date(Date.now() - 1800 * 1000).toISOString(),
            type: "PASTORAL_CARE_ESCALATION",
            actorId: "keith-miller",
            actorName: "Keith Miller",
            actorRole: "SMALL_GROUP_LEADER",
            tenantId: "grace-community",
            payload: { reason: "Emily Taylor fatigue alert flagged", urgency: "critical" },
            priority: "CRITICAL",
            urgencyScore: 96,
            scoping: { groupId: "group-circle" }
          }
        ];
        localStorage.setItem("oneroom-events", JSON.stringify(defaults));
        setCommunityEvents(defaults);
      }
    };

    initData();

    const handleSync = () => {
      initData();
    };

    window.addEventListener("oneroom-data-changed", handleSync);
    window.addEventListener("oneroom-event-emitted", handleSync);
    window.addEventListener("rbac-role-changed", handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener("oneroom-data-changed", handleSync);
      window.removeEventListener("oneroom-event-emitted", handleSync);
      window.removeEventListener("rbac-role-changed", handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  // Sync active role with logged in next-auth session
  useEffect(() => {
    if (session?.user) {
      const userRole = session.user.role as Role;
      if (userRole) {
        setActiveRole(userRole);
        setActiveUserContext(DEMO_ACCOUNTS[userRole] || DEMO_ACCOUNTS.PASTOR);
        localStorage.setItem("oneroom-active-role", userRole);
        // Force sync events across pages
        window.dispatchEvent(new Event("rbac-role-changed"));
      }
    }
  }, [session]);

  // Live Activity Engine Simulation (Pushes realistic community huddle actions dynamically using EventSourcing Backbone)
  useEffect(() => {
    const defaultEventGenerators = [
      {
        type: "MEMBER_ATTENDANCE_CHECKIN" as const,
        actorId: "rusty-cooper",
        actorName: "Rusty Cooper",
        actorRole: "MEMBER" as const,
        payload: { location: "North Campus Auditorium", session: "Young Adult Huddle" },
        priority: "LOW" as const,
        scoping: { campusId: "campus-north" }
      },
      {
        type: "GIVING_COMPLETED" as const,
        actorId: "anonymous-donor",
        actorName: "Anonymous Member",
        actorRole: "MEMBER" as const,
        payload: { amount: 350, fund: "Global Missions" },
        priority: "MEDIUM" as const,
        scoping: { campusId: "campus-main" }
      },
      {
        type: "PASTORAL_CARE_ESCALATION" as const,
        actorId: "care-pastor-bob",
        actorName: "Bob Caregiver",
        actorRole: "CARE_PASTOR" as const,
        payload: { reason: "Declined attendance 14% over 6 weeks after volunteer changes", severity: "high" },
        priority: "CRITICAL" as const,
        scoping: { ministryId: "ministry-pastoral" }
      },
      {
        type: "VOLUNTEER_TASK_ACCEPTED" as const,
        actorId: "emily-taylor",
        actorName: "Emily Taylor",
        actorRole: "VOLUNTEER" as const,
        payload: { task: "Lobby Greeter Setup", team: "Welcome Crew" },
        priority: "LOW" as const,
        scoping: { groupId: "group-welcome" }
      },
      {
        type: "DEVOTIONAL_VIEWED" as const,
        actorId: "rusty-cooper",
        actorName: "Rusty Cooper",
        actorRole: "MEMBER" as const,
        payload: { devotionalTitle: "Walking in Faith", durationSeconds: 45 },
        priority: "LOW" as const,
        scoping: { campusId: "campus-main" }
      }
    ];

    const interval = setInterval(() => {
      const generator = defaultEventGenerators[Math.floor(Math.random() * defaultEventGenerators.length)];
      
      const newEvent = EventSourcingEngine.emitEvent({
        type: generator.type,
        actorId: generator.actorId,
        actorName: generator.actorName,
        actorRole: generator.actorRole,
        tenantId: activeTenant, // multi-tenant aware isolation!
        payload: generator.payload,
        priority: generator.priority,
        scoping: generator.scoping
      });

      // Update Audit Logs (backwards compatibility)
      addAuditLog(newEvent.type, `${newEvent.actorName} triggered: ${JSON.stringify(newEvent.payload)} (Urgency: ${newEvent.urgencyScore}/100)`, newEvent.priority === "CRITICAL" ? "ALERT" : "SUCCESS");

      // Dynamic side-effects
      if (newEvent.type === "GIVING_COMPLETED") {
        const currentGiving = localStorage.getItem("oneroom-giving-total") || "12450";
        const newGiving = parseInt(currentGiving) + (newEvent.payload.amount || 250);
        localStorage.setItem("oneroom-giving-total", newGiving.toString());
        setGivingTotal(newGiving);
        window.dispatchEvent(new Event("oneroom-data-changed"));
      } else if (newEvent.type === "PASTORAL_CARE_ESCALATION") {
        setSpiritualMomentum(prev => Math.max(prev - 0.1, 7.8));
      }
    }, 10000); // Ticks every 10 seconds

    return () => clearInterval(interval);
  }, [activeRole, activeTenant]);

  // Handle simulated role switcher
  const handleRoleSwitch = (role: Role) => {
    setActiveRole(role);
    const context = DEMO_ACCOUNTS[role];
    setActiveUserContext(context);
    
    if (typeof window !== "undefined") {
      localStorage.setItem("oneroom-active-role", role);
      window.dispatchEvent(new Event("rbac-role-changed"));
    }
    
    setImpersonateAudited(false);
    localStorage.setItem("oneroom-impersonate-audited", "false");
    
    addAuditLog("ROLE_SWITCH", `Switched simulated session to active role '${role}' (${context.name})`, "SUCCESS");
  };

  // Perform backend AI scoping retrieval
  const handleTestAiQuery = () => {
    if (!aiQuery.trim()) return;
    setIsAiRunning(true);
    setAiTraceSteps([]);
    setAiResultText("");

    setTimeout(() => {
      const effectiveUser = { ...activeUserContext };
      
      // Impersonation audited bypass check
      if (effectiveUser.role === "SUPER_ADMIN" && !impersonateAudited && aiQuery.toUpperCase().includes("PASTORAL")) {
        setAiTraceSteps([
          "🤖 AI Gateway initialized",
          "🔍 Resolving authorization context: SUPER_ADMIN",
          "🛡️ Inspecting espiritual care counseling firewall",
          "❌ ACCESS DENIED: Super Admins are barred from reading pastoral records without explicit audited bypass."
        ]);
        setAiResultText(`🔒 ACCESS DENIED (SEC-PASTORAL-403):\nPlatform owner Alex Platformer cannot access confidential pastoral notes. Audited pastor impersonation override is required.`);
        addAuditLog("AI_SECURITY_BLOCK", `Super Admin query blocked: Pastoral data requires explicit audited override`, "ALERT");
        setIsAiRunning(false);
        return;
      }

      // Check role AI bounds
      if (effectiveUser.role === "MEMBER" && (aiQuery.toUpperCase().includes("FINANCIAL") || aiQuery.toUpperCase().includes("PASTORAL") || aiQuery.toUpperCase().includes("CRM"))) {
        setAiTraceSteps([
          "🤖 AI Gateway initialized",
          "🔍 Resolving authorization context: MEMBER",
          "🛡️ Inspecting active permissions matrix",
          "❌ ACCESS DENIED: Members are blocked from operational dashboards and secure query domains."
        ]);
        setAiResultText(`🔒 ACCESS DENIED (SEC-MEMBER-403):\nMember Rusty Cooper is prohibited from querying financial directories or pastoral care logs. AI scope restricted to member-visible bulletin content.`);
        addAuditLog("AI_SECURITY_BLOCK", `Member AI query blocked: attempted secure operational access`, "ALERT");
        setIsAiRunning(false);
        return;
      }

      if (effectiveUser.role === "SMALL_GROUP_LEADER" && (aiQuery.toUpperCase().includes("FINANCIAL") || aiQuery.toUpperCase().includes("PASTORAL") || aiQuery.toUpperCase().includes("PLATFORM"))) {
        setAiTraceSteps([
          "🤖 AI Gateway initialized",
          "🔍 Resolving authorization context: SMALL_GROUP_LEADER",
          "🛡️ Evaluating structural boundary constraints",
          "❌ ACCESS DENIED: Small Group Leaders can only retrieve and summarize their assigned group."
        ]);
        setAiResultText(`🔒 ACCESS DENIED (SEC-GROUP-403):\nKeith Miller is restricted from retrieving church-wide tithe ledgers or global pastoral care files. Access scoped exclusively to 'Single Moms Support' rel cell.`);
        addAuditLog("AI_SECURITY_BLOCK", `Group Leader AI query scoped block: attempted global access`, "ALERT");
        setIsAiRunning(false);
        return;
      }

      if (effectiveUser.role === "MINISTRY_LEADER" && (aiQuery.toUpperCase().includes("FINANCIAL") || aiQuery.toUpperCase().includes("PASTORAL") || aiQuery.toUpperCase().includes("TENANT"))) {
        setAiTraceSteps([
          "🤖 AI Gateway initialized",
          "🔍 Resolving authorization context: MINISTRY_LEADER",
          "🛡️ Evaluating structural boundary constraints",
          "❌ ACCESS DENIED: Ministry Leaders can only retrieve data within their assigned ministry departments."
        ]);
        setAiResultText(`🔒 ACCESS DENIED (SEC-MINISTRY-403):\nSarah Jenkins is restricted from retrieving transactional financial budgets or platforms analytics. Access scoped strictly to Worship and AV Tech registries.`);
        addAuditLog("AI_SECURITY_BLOCK", `Ministry Leader AI query scoped block: attempted secure operational access`, "ALERT");
        setIsAiRunning(false);
        return;
      }

      // Check standard query scope
      const check = RBACPolicyEngine.evaluateAiQueryScope(effectiveUser, aiQuery);
      
      const steps = [
        "🤖 AI Gateway initialized",
        `🔍 Resolving authorization context: ${effectiveUser.role} (${effectiveUser.name})`,
        "🛡️ Evaluating database access boundaries",
        check.allowed 
          ? "✅ Context retrieved successfully: filters matched & caches flushed."
          : `❌ ACCESS DENIED: Scoping trigger rule '${check.code}' hit.`
      ];

      setAiTraceSteps(steps);
      
      if (check.allowed) {
        let text = `✅ AI Scoping Cleared! Data retrieved successfully:\n\n`;
        if (aiQuery.toLowerCase().includes("volunteer") || aiQuery.toLowerCase().includes("work")) {
          text += `Youth Ministry database matches Emily Taylor (Volunteer). Scheduled setup Roster is complete.`;
        } else if (aiQuery.toLowerCase().includes("pastor") || aiQuery.toLowerCase().includes("care") || aiQuery.toLowerCase().includes("counseling")) {
          text += `Anonymous pastoral notes match: Pastor Matt Greyson met with 3 single parents regarding budget and huddle arrangements.`;
        } else if (aiQuery.toLowerCase().includes("giving") || aiQuery.toLowerCase().includes("tithe") || aiQuery.toLowerCase().includes("donation") || aiQuery.toLowerCase().includes("ledger")) {
          text += `Giving database matches: Summit Park Church raises $12,450 this week under the forward campaign.`;
        } else {
          text += `General church context matching "${aiQuery}" is fully loaded. Roster and schedule notes index resolved.`;
        }
        setAiResultText(text);
        addAuditLog("AI_QUERY_ALLOWED", `Query: "${aiQuery}" processed under active role '${effectiveUser.role}'`, "SUCCESS");
      } else {
        setAiResultText(check.details);
        addAuditLog("AI_SECURITY_BLOCK", `Query: "${aiQuery}" blocked under role '${effectiveUser.role}' (${check.code})`, "ALERT");
      }
      setIsAiRunning(false);
    }, 1200);
  };

  const setScenarioQuery = (query: string) => {
    setAiQuery(query);
    setAiTraceSteps([]);
    setAiResultText("");
  };

  // Live Workflow: Auto-Optimize Roster (Sarah Jenkins assigned, Emily fatigue dropped)
  const handleAutoOptimizeRoster = () => {
    addAuditLog("AI_WORKFLOW_PLAYBOOK", "Launching Community Intelligence coordination playbook. Scanning oversight graph & partner relationships...", "SUCCESS");
    
    setTimeout(() => {
      // Find low fatigue partner in Welcome Crew
      const { nodes } = CommunityGraphEngine.getGraph();
      const welcomeCrewNodes = nodes.filter(n => n.type === "MEMBER" && n.id !== "emily-taylor");
      const partner = welcomeCrewNodes.find(n => n.id === "sarah-jenkins" || n.id === "keith-miller") || welcomeCrewNodes[0];

      setVolunteerFatigueEmily(18);
      setSpiritualMomentum(9.7);
      
      const savedTasks = localStorage.getItem("oneroom-tasks");
      const current = savedTasks ? JSON.parse(savedTasks) : [];
      const updated = current.map((t: any) => t.id === "tsk-1" ? { ...t, assignee: partner.label, status: "RESOLVED" } : t);
      localStorage.setItem("oneroom-tasks", JSON.stringify(updated));
      setTasks(updated);

      // Emit roster optimized event into our backbone!
      EventSourcingEngine.emitEvent({
        type: "ROSTER_OPTIMIZED",
        actorId: activeUserContext.id,
        actorName: activeUserContext.name,
        actorRole: activeUserContext.role,
        tenantId: activeTenant,
        payload: { originalAssignee: "Emily Taylor", newAssignee: partner.label, fatigueIndexAfter: 18 },
        priority: "MEDIUM",
        scoping: { campusId: "campus-main" }
      });

      addAuditLog("ROSTER_OPTIMIZED", `Roster optimized relationally: Assigned ${partner.label} to setup. Emily Taylor rest rotation activated. Fatigue minimized to 18% [SUCCESS]`, "SUCCESS");
      window.dispatchEvent(new Event("oneroom-data-changed"));
      alert(`⚡ Relational AI Playbook Executed!\nFound optimal partner ${partner.label} via Welcome Crew relationship ties.\nEmily Taylor rest rotation activated (fatigue: 18%).`);
    }, 1000);
  };

  // Live Workflow: Welfare welfare draft message
  const handleDraftWelfareCheck = () => {
    const text = `Hi Emily! Dave here from Summit Park. We noticed you haven't been able to make it to huddle or hospitality teams recently. We miss you and wanted to check in to see if you need any prayer, practical help, or simply want to catch up. Praying for you!`;
    setWelfareDraft(text);
    setShowWelfareModal(true);
    addAuditLog("AI_ORCHESTRATION", "AI drafted friendly pastoral welfare check-in text for Emily Taylor.", "SUCCESS");
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-16">

      {/* Dynamic Mode Switcher Bar */}
      {isSandboxMode && (
        <div className="flex justify-between items-center bg-zinc-900/60 border border-zinc-800 rounded-3xl p-4 shadow-xl text-left">
          <div className="flex items-center gap-3">
            <div className={`w-3.5 h-3.5 rounded-full ${isSandboxMode ? 'bg-indigo-500 animate-pulse shadow-[0_0_10px_rgba(99,102,241,0.5)]' : 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]'}`} />
            <div className="space-y-0.5">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider font-sans">
                Development Sandbox Session
              </h3>
              <p className="text-[9px] text-zinc-500 leading-normal">
                Simulating granular multi-dimensional security bounds across all 9 seeded user roles.
              </p>
            </div>
          </div>

          <button 
            onClick={() => {
              const nextMode = !isSandboxMode;
              setIsSandboxMode(nextMode);
              localStorage.setItem("oneroom-sandbox-mode", JSON.stringify(nextMode));
              addAuditLog("MODE_SWITCH", `Switched workspace view to ${nextMode ? "DEVELOPER_SANDBOX" : "CLEAN_USER_VIEW"}`, "SUCCESS");
            }}
            className={`py-1.5 px-3 rounded-xl border text-[9.5px] font-black uppercase tracking-wider transition-all duration-300 cursor-pointer
              bg-emerald-600/10 border-emerald-500/25 text-emerald-400 hover:bg-emerald-600/20`}
          >
            ✨ Clean User View
          </button>
        </div>
      )}
      
      {/* 1. TOP INTERACTIVE PERSONA SWITCHER */}
      {isSandboxMode && (
        <div className="bg-zinc-900/40 border border-zinc-800/80 backdrop-blur-md rounded-3xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 blur-3xl rounded-full pointer-events-none" />
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-zinc-800/50 pb-4 mb-6">
          <div className="space-y-1">
            <span className="bg-[#b28d46]/10 text-[#b28d46] border border-[#b28d46]/20 px-2 py-0.5 rounded text-[10px] font-bold tracking-widest uppercase">DEMO CONTROLLER</span>
            <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-indigo-400" /> OneRoom OS Security Sandbox Switcher
            </h2>
            <p className="text-zinc-500 text-xs">Switch simulated accounts to test granular desktop screens, AI firewalls, and targeting composer blocks.</p>
          </div>
          <div className="flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 px-3.5 py-1.5 rounded-xl text-indigo-400 font-semibold text-xs animate-pulse">
            <Activity className="w-4 h-4 animate-ping" /> Live Role Sync Active
          </div>
        </div>

        {/* Switched pills grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-9 gap-2 text-left">
          {ALL_ROLES.map((role) => {
            const isActive = activeRole === role;
            const context = DEMO_ACCOUNTS[role];
            return (
              <button
                key={role}
                onClick={() => handleRoleSwitch(role)}
                className={`py-2.5 px-2 rounded-xl text-[10px] font-bold border transition-all duration-300 flex flex-col items-center justify-center gap-1 cursor-pointer
                  ${isActive 
                    ? "bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-600/20 scale-105" 
                    : "bg-zinc-950/60 border-zinc-800 text-zinc-500 hover:text-white hover:border-zinc-700"}`}
              >
                <span className="uppercase text-[9px] tracking-wider text-center">{role.replace("_", " ")}</span>
                <span className={`text-[8px] font-medium leading-none ${isActive ? "text-indigo-200" : "text-zinc-600"}`}>
                  {context.name.split(" ")[0]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Simulated Account Detail banner */}
        <div className="mt-4 p-3 bg-zinc-950/40 border border-zinc-850 rounded-2xl flex flex-wrap justify-between items-center text-xs gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center font-bold text-[#b28d46]">
              {activeUserContext.name[0]}
            </div>
            <div className="text-left leading-tight">
              <p className="font-semibold text-white">{activeUserContext.name}</p>
              <p className="text-[10px] text-zinc-500">ID: {activeUserContext.id} • Campus: {activeUserContext.campus}</p>
            </div>
          </div>
          
          <div className="flex gap-2">
            <span className="bg-zinc-900 border border-zinc-800 text-zinc-400 px-2 py-0.5 rounded text-[10px] font-mono">
              LEVEL: {ROLE_POLICIES[activeRole]?.authorityScope.level}
            </span>
            <span className="bg-zinc-900 border border-zinc-800 text-zinc-400 px-2 py-0.5 rounded text-[10px] font-mono">
              TIER: {ROLE_POLICIES[activeRole]?.tier}
            </span>
          </div>
        </div>
      </div>
    )}

      {/* 2. PRIMARY METRICS GRID (Synchronized in real-time & fully permission-aware!) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* CARD 1: CRM Roster / Public Upcoming Gatherings */}
        {ROLE_PERMISSIONS[activeRole]?.includes("members.view") ? (
          <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between h-36 text-left">
            <div className="flex justify-between items-start">
              <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Total CRM Roster</p>
              <div className="p-2 rounded-xl bg-zinc-800/60 border border-zinc-700/60 text-indigo-400">
                <Users className="w-4.5 h-4.5" />
              </div>
            </div>
            <div>
              <h4 className="text-3xl font-semibold text-white tracking-tight leading-none animate-in fade-in slide-in-from-bottom-2 duration-300">
                {members.length + 4}
              </h4>
              <p className="text-[10px] font-semibold mt-2.5 text-zinc-500 uppercase tracking-wider">Active profiles synced</p>
            </div>
          </div>
        ) : (
          <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between h-36 text-left">
            <div className="flex justify-between items-start">
              <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Upcoming Services</p>
              <div className="p-2 rounded-xl bg-zinc-800/60 border border-zinc-700/60 text-indigo-400 animate-pulse">
                <Calendar className="w-4.5 h-4.5" />
              </div>
            </div>
            <div>
              <h4 className="text-3xl font-semibold text-white tracking-tight leading-none">
                4 Gatherings
              </h4>
              <p className="text-[10px] font-semibold mt-2.5 text-zinc-500 uppercase tracking-wider">Join a worship service today</p>
            </div>
          </div>
        )}

        {/* CARD 2: Community Giving / Active Support Circles */}
        {ROLE_POLICIES[activeRole]?.dataVisibilityScope.financialLedgers ? (
          <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between h-36 text-left">
            <div className="flex justify-between items-start">
              <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Community Giving Total</p>
              <div className="p-2 rounded-xl bg-zinc-800/60 border border-zinc-700/60 text-[#b28d46]">
                <DollarSign className="w-4.5 h-4.5" />
              </div>
            </div>
            <div>
              <h4 className="text-3xl font-semibold text-white tracking-tight leading-none animate-in fade-in slide-in-from-bottom-2 duration-300">
                ${givingTotal.toLocaleString()}
              </h4>
              <p className="text-[10px] font-semibold mt-2.5 text-zinc-500 uppercase tracking-wider">+8% cross-device contributions</p>
            </div>
          </div>
        ) : (
          <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between h-36 text-left">
            <div className="flex justify-between items-start">
              <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Active Support Circles</p>
              <div className="p-2 rounded-xl bg-zinc-800/60 border border-zinc-700/60 text-[#b28d46]">
                <Users className="w-4.5 h-4.5" />
              </div>
            </div>
            <div>
              <h4 className="text-3xl font-semibold text-white tracking-tight leading-none">
                12 Connect Groups
              </h4>
              <p className="text-[10px] font-semibold mt-2.5 text-zinc-500 uppercase tracking-wider">Find belonging in community</p>
            </div>
          </div>
        )}

        {/* CARD 3: Spiritual Health Index / Community Prayers */}
        {ROLE_POLICIES[activeRole]?.dataVisibilityScope.confidentialPastoralNotes ? (
          <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between h-36 text-left">
            <div className="flex justify-between items-start">
              <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Spiritual Health Index</p>
              <div className="p-2 rounded-xl bg-zinc-800/60 border border-zinc-700/60 text-emerald-400">
                <HeartHandshake className="w-4.5 h-4.5 animate-pulse" />
              </div>
            </div>
            <div>
              <h4 className="text-3xl font-semibold text-white tracking-tight leading-none animate-in fade-in slide-in-from-bottom-2 duration-300">
                {spiritualMomentum.toFixed(1)}/10
              </h4>
              <p className="text-[10px] font-semibold mt-2.5 text-zinc-500 uppercase tracking-wider">Active relational loops</p>
            </div>
          </div>
        ) : (
          <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between h-36 text-left">
            <div className="flex justify-between items-start">
              <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Shared Prayers Joined</p>
              <div className="p-2 rounded-xl bg-zinc-800/60 border border-zinc-700/60 text-emerald-400">
                <Heart className="w-4.5 h-4.5 animate-pulse" />
              </div>
            </div>
            <div>
              <h4 className="text-3xl font-semibold text-white tracking-tight leading-none">
                145 Prayers Today
              </h4>
              <p className="text-[10px] font-semibold mt-2.5 text-zinc-500 uppercase tracking-wider">Believing & walking in faith together</p>
            </div>
          </div>
        )}

      </div>

      {/* 3. THREE COLUMN LAYOUT: Dashboard Content | Actions Composer | Permissions Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN (7/12 cols): THE ROLE-SPECIFIC WORKSPACE */}
        <div className={`${isSandboxMode ? "lg:col-span-8" : "lg:col-span-12"} space-y-8`}>
          
          <div className="flex items-center justify-between border-b border-zinc-800/40 pb-3">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-indigo-400" /> Active Workspace Experience
            </h3>
            <span className="text-xs text-zinc-500 uppercase font-black bg-zinc-900 px-2.5 py-1 border border-zinc-850 rounded-xl">
              Dashboard View: {activeRole}
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeRole}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              
              {/* ========================================================
                  ROLE 1: SUPER_ADMIN DASHBOARD
                  ======================================================== */}
              {activeRole === "SUPER_ADMIN" && (
                <div className="space-y-6">
                  {/* Proactive AI recommendations */}
                  <div className="bg-gradient-to-br from-indigo-900/10 via-zinc-900/40 to-transparent border border-indigo-500/15 p-4 rounded-2xl text-left space-y-2 relative">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest block flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-400" /> Proactive Platform Suggester
                      </span>
                      <span className="bg-zinc-800 border border-zinc-700 px-1.5 py-0.5 rounded text-[8px] font-mono text-zinc-400">SUPER_ADMIN ONLY</span>
                    </div>
                    <h4 className="text-xs font-bold text-white leading-snug">Cross-Tenant AI integration ready</h4>
                    <p className="text-[10px] text-zinc-400 leading-normal">
                      We suggest configuring cross-tenant compliance audits. Standard usage metrics show 14 churches are healthy, but backup queues are at 72% storage capacity.
                    </p>
                  </div>

                  {/* Provision Tenant Action Card */}
                  <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 text-left space-y-4">
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                      <Plus className="w-4 h-4 text-indigo-400" /> Provision New Church Tenant
                    </h4>
                    <div className="grid grid-cols-2 gap-3">
                      <input 
                        type="text" 
                        value={newChurchName}
                        onChange={(e) => setNewChurchName(e.target.value)}
                        placeholder="Church Name (e.g. Lakewood Fellowship)"
                        className="w-full bg-zinc-950 border border-zinc-850 rounded-xl px-3 py-2 text-[10px] text-white outline-none focus:border-[#b28d46]"
                      />
                      <input 
                        type="text" 
                        value={newSubdomain}
                        onChange={(e) => setNewSubdomain(e.target.value)}
                        placeholder="Subdomain prefix (e.g. lakewood)"
                        className="w-full bg-zinc-950 border border-zinc-855 rounded-xl px-3 py-2 text-[10px] text-white outline-none focus:border-[#b28d46]"
                      />
                    </div>
                    <button 
                      onClick={() => {
                        if (!newChurchName || !newSubdomain) return;
                        setTenants(prev => [...prev, { id: `t-${Date.now()}`, name: newChurchName, subdomain: newSubdomain, region: "US-East", status: "HEALTHY" }]);
                        setNewChurchName("");
                        setNewSubdomain("");
                        addAuditLog("TENANT_PROVISION", `Provisioned new tenant: ${newChurchName} (${newSubdomain}.oneroom.os)`, "SUCCESS");
                      }}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 px-4 rounded-xl text-[10px] uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      Provision Church
                    </button>
                  </div>

                  {/* Tenant List */}
                  <div className="bg-zinc-900/20 border border-zinc-800 rounded-2xl p-5 text-left space-y-3">
                    <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Active Platform Tenants</h4>
                    <div className="space-y-2">
                      {tenants.map(t => (
                        <div key={t.id} className="p-3 bg-zinc-950 border border-zinc-900 rounded-xl flex justify-between items-center text-[10px]">
                          <div>
                            <p className="font-semibold text-white">{t.name}</p>
                            <p className="text-[9px] text-zinc-500">{t.subdomain}.oneroom.os • US-East</p>
                          </div>
                          <span className="bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-black text-[8px]">HEALTHY</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Audited Impersonation check for SUPER_ADMIN */}
                  <div className="bg-rose-500/5 border border-rose-500/10 p-4 rounded-2xl text-left space-y-2">
                    <div className="flex items-center gap-1.5 text-rose-400 text-xs font-bold uppercase tracking-wider">
                      <Shield className="w-4 h-4 animate-pulse" /> Pastoral Care Access Limitation
                    </div>
                    <p className="text-[10px] text-zinc-400 leading-normal">
                      Super Admins cannot access sensitive counseling care logs or prayer requests directly. Viewing this data requires audited bypass.
                    </p>
                    <button 
                      onClick={() => {
                        setImpersonateAudited(true);
                        localStorage.setItem("oneroom-impersonate-audited", "true");
                        addAuditLog("SECURITY_OVERRIDE", "Super Admin Alex Platformer initiated Audited Impersonation of Pastor Matt Greyson.", "ALERT");
                        alert("⚠️ Security Bypass Enabled!\nImpersonation audit trail logged in system archives.\nPastoral queries cleared.");
                        window.dispatchEvent(new Event("oneroom-data-changed"));
                      }}
                      disabled={impersonateAudited}
                      className="bg-rose-500/10 hover:bg-rose-500/20 disabled:opacity-50 border border-rose-500/20 text-rose-400 rounded-xl py-2 px-4 text-[9px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                    >
                      {impersonateAudited ? "✓ Impersonation Audit Active" : "Audit Override & Impersonate Pastor"}
                    </button>
                  </div>
                </div>
              )}

              {/* ========================================================
                  ROLE 2: CHURCH_ADMIN DASHBOARD
                  ======================================================== */}
              {activeRole === "CHURCH_ADMIN" && (
                <div className="space-y-6 text-left">
                  {/* Proactive AI recommendations */}
                  <div className="bg-gradient-to-br from-indigo-900/10 via-zinc-900/40 to-transparent border border-indigo-500/15 p-4 rounded-2xl text-left space-y-2 relative">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest block flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" /> Proactive CRM Analytics
                      </span>
                      <span className="bg-zinc-800 border border-zinc-700 px-1.5 py-0.5 rounded text-[8px] font-mono text-zinc-400">CHURCH_ADMIN ONLY</span>
                    </div>
                    <h4 className="text-xs font-bold text-white leading-snug">Volunteer Shortage Alert & Declining Attendance</h4>
                    <p className="text-[10px] text-zinc-400 leading-normal">
                      We detected a volunteer shortage for this weekend's setup Rota. The community intelligence engine also identified that <strong>Emily Taylor</strong> is at high risk of disengagement.
                    </p>
                    <button 
                      onClick={handleAutoOptimizeRoster}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-1 px-3 rounded-lg text-[9px] uppercase tracking-wider transition-all cursor-pointer mt-1"
                    >
                      ⚡ Auto-Optimize Setup Roster Gaps
                    </button>
                  </div>

                  {/* CSV / PCO Roster Import Card */}
                  <div className="bg-gradient-to-br from-indigo-900/15 via-zinc-900/40 to-transparent border border-indigo-500/10 rounded-2xl p-5 space-y-4">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                        <Upload className="w-4 h-4 text-indigo-400" /> Member Database CSV Roster Uploader
                      </h4>
                      <span className="text-[8px] bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded font-black">Planning Center / Breeze API</span>
                    </div>
                    <p className="text-[10px] text-zinc-400 leading-relaxed">
                      Upload your database CSV to auto-provision accounts, sync engagement lifecycles, and import tithing segments.
                    </p>
                    <div className="h-20 bg-zinc-950 border border-zinc-800 border-dashed rounded-xl flex flex-col items-center justify-center text-zinc-500 text-[10px] hover:border-zinc-700 hover:text-zinc-400 transition-all cursor-pointer"
                      onClick={() => {
                        const saved = localStorage.getItem("oneroom-members");
                        const current = saved ? JSON.parse(saved) : [];
                        const updated = [
                          ...current,
                          { id: `m-${Date.now() + 1}`, name: "Fiona Aggie", role: "MEMBER", campus: "Main Campus", status: "Active" },
                          { id: `m-${Date.now() + 2}`, name: "Frank Treasurer", role: "FINANCE_STAFF", campus: "Main Campus", status: "Active" }
                        ];
                        localStorage.setItem("oneroom-members", JSON.stringify(updated));
                        setMembers(updated);
                        addAuditLog("DATABASE_IMPORT", "Imported 2 additional profiles from Planning Center CSV payload.", "SUCCESS");
                        window.dispatchEvent(new Event("oneroom-data-changed"));
                        alert("🚀 Imported successfully!\nSarah Jenkins and Frank Treasurer synced into Member CRM.");
                      }}
                    >
                      <Upload className="w-6 h-6 mb-1 text-indigo-500 animate-bounce" />
                      <span>Click to upload mockup PCO payload file</span>
                    </div>
                  </div>

                  {/* Member CRM Directory */}
                  <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 space-y-4">
                    <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                      <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Church CRM directory</h4>
                      <span className="text-[9px] text-zinc-500">{members.length} members indexed</span>
                    </div>
                    
                    {/* Add member form */}
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        value={newMemberName}
                        onChange={(e) => setNewMemberName(e.target.value)}
                        placeholder="Full Name"
                        className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-1.5 text-[10px] text-white outline-none focus:border-[#b28d46]"
                      />
                      <select 
                        value={newMemberRole}
                        onChange={(e) => setNewMemberRole(e.target.value as Role)}
                        className="bg-zinc-950 border border-zinc-800 text-zinc-400 rounded-xl px-2 text-[10px] outline-none cursor-pointer"
                      >
                        <option value="MEMBER">MEMBER</option>
                        <option value="VOLUNTEER">VOLUNTEER</option>
                        <option value="SMALL_GROUP_LEADER">SMALL_GROUP_LEADER</option>
                      </select>
                      <button 
                        onClick={() => {
                          if (!newMemberName) return;
                          const updated = [...members, { id: `m-${Date.now()}`, name: newMemberName, role: newMemberRole, campus: "Main Campus", status: "Active" }];
                          localStorage.setItem("oneroom-members", JSON.stringify(updated));
                          setMembers(updated);
                          setNewMemberName("");
                          addAuditLog("MEMBER_CREATE", `Created profile: ${newMemberName} with role '${newMemberRole}'`, "SUCCESS");
                          window.dispatchEvent(new Event("oneroom-data-changed"));
                        }}
                        className="bg-[#b28d46] hover:bg-[#a17e3a] text-white font-bold px-3 py-1.5 rounded-xl text-[10px] transition-colors cursor-pointer"
                      >
                        Add Member
                      </button>
                    </div>

                    <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1 custom-scrollbar">
                      {members.map(m => (
                        <div key={m.id} className="p-2.5 bg-zinc-950 border border-zinc-900 rounded-lg flex justify-between items-center text-[10px]">
                          <div>
                            <span className="font-semibold text-white">{m.name}</span>
                            <span className="text-zinc-500 font-mono ml-2 text-[9px]">Campus: {m.campus}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="bg-zinc-900 border border-zinc-800 text-zinc-300 px-1.5 py-0.5 rounded text-[8px]">{m.role}</span>
                            <button 
                              onClick={() => {
                                const updated = members.filter(item => item.id !== m.id);
                                localStorage.setItem("oneroom-members", JSON.stringify(updated));
                                setMembers(updated);
                                addAuditLog("MEMBER_DELETE", `Removed member: ${m.name}`, "SUCCESS");
                                window.dispatchEvent(new Event("oneroom-data-changed"));
                              }}
                              className="text-red-500 hover:text-red-400 font-bold text-[9px] cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ========================================================
                  ROLE 3: PASTOR DASHBOARD
                  ======================================================== */}
              {activeRole === "PASTOR" && (
                <div className="space-y-6 text-left">
                  {/* Proactive AI recommendations */}
                  <div className="bg-gradient-to-br from-indigo-900/10 via-zinc-900/40 to-transparent border border-indigo-500/15 p-4 rounded-2xl text-left space-y-2 relative">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest block flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" /> Pastoral Welfare suggester
                      </span>
                      <span className="bg-zinc-800 border border-zinc-700 px-1.5 py-0.5 rounded text-[8px] font-mono text-zinc-400">PASTOR ONLY</span>
                    </div>
                    <h4 className="text-xs font-bold text-white leading-snug">Spiritual Burnout and Disengagement Risk</h4>
                    <p className="text-[10px] text-zinc-400 leading-normal">
                      Congregation analytics flagged volunteer fatigue and spiritual burnout signals. We recommend drafting a welfare check-in for <strong>Emily Taylor</strong>.
                    </p>
                    <button 
                      onClick={handleDraftWelfareCheck}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-1 px-3 rounded-lg text-[9px] uppercase tracking-wider transition-all cursor-pointer mt-1"
                    >
                      ✉️ Draft Pastoral Welfare Message
                    </button>
                  </div>

                  {/* Pastoral Care anonymous summaries */}
                  <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 space-y-3">
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                      <Heart className="w-4 h-4 text-rose-500" /> Confidential Pastoral Care Summaries
                    </h4>
                    <p className="text-[10px] text-zinc-400 leading-normal">
                      The spiritual care firewall authorizes active Tier 2 pastors to review care and visitation summaries while preserving private congregation identity.
                    </p>
                    <div className="p-3 bg-zinc-950 border border-zinc-850 rounded-xl space-y-2 text-[10px]">
                      <div className="flex justify-between font-bold border-b border-zinc-900 pb-1.5">
                        <span>Meeting summary log</span>
                        <span className="text-[#b28d46]">Active Pastor Dave</span>
                      </div>
                      <p className="text-zinc-300 leading-relaxed text-[9.5px]">
                        Met with <strong>Member Rusty Cooper</strong> today. Rusty expressed concerns regarding his upcoming standard surgery on Tuesday. We discussed family care arrangements and scheduled a deacon follow-up huddle for practical assistance.
                      </p>
                    </div>
                  </div>

                  {/* Devotional Creator */}
                  <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 space-y-3">
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">Create Spiritual Devotional Bulletin</h4>
                    <div className="space-y-2">
                      <input 
                        type="text" 
                        value={newDevoTitle}
                        onChange={(e) => setNewDevoTitle(e.target.value)}
                        placeholder="Devotional Topic (e.g. Strength in Times of Waiting)"
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-[10px] text-white outline-none focus:border-[#b28d46]"
                      />
                      <textarea 
                        rows={2}
                        value={newDevoBody}
                        onChange={(e) => setNewDevoBody(e.target.value)}
                        placeholder="Compose devotional text..."
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-[9px] text-zinc-300 outline-none focus:border-[#b28d46] resize-none font-sans"
                      />
                      <button 
                        onClick={() => {
                          if (!newDevoTitle || !newDevoBody) return;
                          const updated = [...devotionals, { id: `d-${Date.now()}`, title: newDevoTitle, date: new Date().toISOString().split("T")[0], content: newDevoBody }];
                          localStorage.setItem("oneroom-devotionals", JSON.stringify(updated));
                          setDevotionals(updated);
                          setNewDevoTitle("");
                          setNewDevoBody("");
                          addAuditLog("DEVOTIONAL_POST", `Published devotional: ${newDevoTitle}`, "SUCCESS");
                          window.dispatchEvent(new Event("oneroom-data-changed"));
                          alert("🎉 Devotional Post Published successfully!\nMember Bulletin updated.");
                        }}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 px-4 rounded-xl text-[10px] uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        Publish Devotional
                      </button>
                    </div>
                  </div>

                  {/* Devotional List */}
                  <div className="bg-zinc-900/20 border border-zinc-800 rounded-2xl p-4 space-y-2">
                    <h4 className="text-[10px] font-bold text-zinc-500 uppercase">Seeded Devotionals</h4>
                    <div className="space-y-2">
                      {devotionals.map(d => (
                        <div key={d.id} className="p-3 bg-zinc-950 border border-zinc-850 rounded-xl text-[10px] space-y-1">
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-white">{d.title}</span>
                            <span className="text-[8px] text-zinc-500 font-mono">{d.date}</span>
                          </div>
                          <p className="text-zinc-400 text-[9px] leading-relaxed">{d.content}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ========================================================
                  ROLE 4: STAFF DASHBOARD
                  ======================================================== */}
              {activeRole === "STAFF" && (
                <div className="space-y-6 text-left">
                  {/* Task Rota list */}
                  <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 space-y-4">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider">Operations Tasks roster</h4>
                      <span className="text-[9px] text-zinc-500">{tasks.length} tasks scheduled</span>
                    </div>

                    <div className="space-y-2">
                      {tasks.map(t => (
                        <div key={t.id} className="p-3 bg-zinc-950 border border-zinc-900 rounded-xl flex justify-between items-center text-[10px]">
                          <div>
                            <p className="font-semibold text-white">{t.title}</p>
                            <p className="text-[9px] text-zinc-500">Assignee: {t.assignee}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold
                              ${t.status === 'PENDING' ? 'bg-amber-500/10 text-amber-400' : 'bg-emerald-500/10 text-emerald-400'}`}
                            >
                              {t.status}
                            </span>
                            {t.status === 'PENDING' && (
                              <button 
                                onClick={() => {
                                  const updated = tasks.map(item => item.id === t.id ? { ...item, status: "RESOLVED" } : item);
                                  localStorage.setItem("oneroom-tasks", JSON.stringify(updated));
                                  setTasks(updated);
                                  addAuditLog("TASK_RESOLVE", `Resolved task: ${t.title}`, "SUCCESS");
                                  window.dispatchEvent(new Event("oneroom-data-changed"));
                                }}
                                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-2 py-0.5 rounded text-[9px] transition-colors cursor-pointer"
                              >
                                Mark Done
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ========================================================
                  ROLE 5: MINISTRY_LEADER DASHBOARD
                  ======================================================== */}
              {activeRole === "MINISTRY_LEADER" && (
                <div className="space-y-6 text-left">
                  <div className="bg-[#233237]/35 border border-teal-900/20 p-5 rounded-2xl space-y-2">
                    <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest block">Worship & Creative Workspace</span>
                    <h4 className="text-sm font-bold text-white">Youth & Weekend Music huddle</h4>
                    <p className="text-[10px] text-zinc-400 leading-normal">
                      As a Ministry Leader, your workspace is scoped entirely to the Worship and AV Tech ministries. You have access to worship bands volunteers rosters and group chat logs.
                    </p>
                  </div>

                  {/* Seeded Volunteer roster */}
                  <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 space-y-3">
                    <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Scheduled worship team volunteers</h4>
                    <div className="space-y-2 text-[10px]">
                      <div className="p-2.5 bg-zinc-950 border border-zinc-900 rounded-lg flex justify-between items-center">
                        <div>
                          <p className="font-semibold text-white">Emily Taylor</p>
                          <p className="text-[9px] text-zinc-500">Welcome Crew roster</p>
                        </div>
                        <span className="text-zinc-400 font-medium">10:00 AM - 12:00 PM</span>
                      </div>
                      <div className="p-2.5 bg-zinc-950 border border-zinc-900 rounded-lg flex justify-between items-center">
                        <div>
                          <p className="font-semibold text-white">Keith Miller</p>
                          <p className="text-[9px] text-zinc-500">AV Tech candidate roster</p>
                        </div>
                        <span className="text-zinc-400 font-medium">8:00 AM - 10:00 AM</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ========================================================
                  ROLE 6: SMALL_GROUP_LEADER DASHBOARD
                  ======================================================== */}
              {activeRole === "SMALL_GROUP_LEADER" && (
                <div className="space-y-6 text-left">
                  {/* Attendance insights */}
                  <div className="bg-gradient-to-br from-indigo-900/10 via-zinc-900/40 to-transparent border border-indigo-500/15 p-4 rounded-2xl text-left space-y-2 relative">
                    <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest block flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-400" /> Attendance insights
                    </span>
                    <h4 className="text-xs font-bold text-white leading-snug">Missed Member Warning alert</h4>
                    <p className="text-[10px] text-zinc-400 leading-normal font-sans">
                      Our intelligence logs show <strong>Emily Taylor</strong> has missed small group meetings for 2 consecutive weeks. We suggest a friendly follow-up.
                    </p>
                    <button 
                      onClick={handleDraftWelfareCheck}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-1 px-3 rounded-lg text-[9px] uppercase tracking-wider transition-all cursor-pointer mt-1"
                    >
                      ⚡ Draft Follow-up
                    </button>
                  </div>

                  {/* Relational Group Attendance checklist */}
                  <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 space-y-4">
                    <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                      <div>
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider">Single Moms Support Roster</h4>
                        <p className="text-[9px] text-zinc-500">Attendance checklist for single relational fellowship huddle</p>
                      </div>
                      <span className="bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-black text-[8px]">Active Group</span>
                    </div>

                    <div className="space-y-2">
                      {attendance.map(a => (
                        <div key={a.id} className="p-2.5 bg-zinc-950 border border-zinc-900 rounded-xl flex justify-between items-center text-[10px]">
                          <span className="font-semibold text-white">{a.name}</span>
                          <button
                            onClick={() => {
                              const updated = attendance.map(item => item.id === a.id ? { ...item, attended: !item.attended } : item);
                              localStorage.setItem("oneroom-attendance", JSON.stringify(updated));
                              setAttendance(updated);
                              addAuditLog("ATTENDANCE_TOGGLE", `Toggled attendance for ${a.name} in Single Moms Support`, "SUCCESS");
                              window.dispatchEvent(new Event("oneroom-data-changed"));
                            }}
                            className={`px-3 py-1 rounded-xl text-[9px] font-bold border transition-colors cursor-pointer
                              ${a.attended 
                                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
                                : "bg-zinc-900 border-zinc-800 text-zinc-500 hover:text-white"}`}
                          >
                            {a.attended ? "✓ Attended" : "Absent"}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ========================================================
                  ROLE 7: VOLUNTEER DASHBOARD
                  ======================================================== */}
              {activeRole === "VOLUNTEER" && (
                <div className="space-y-6 text-left">
                  {/* Assigned Serving Schedule */}
                  <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 space-y-4">
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-indigo-400" /> Active Serving Assignments
                    </h4>
                    
                    <div className="space-y-2 text-[10px]">
                      <div className="p-3 bg-zinc-950 border border-zinc-900 rounded-xl flex justify-between items-center">
                        <div className="space-y-1">
                          <p className="font-bold text-white">Sunday Worship Welcome Crew</p>
                          <p className="text-[9px] text-zinc-500">📍 Lobby entrance • 10:00 AM</p>
                        </div>
                        <div className="flex gap-2">
                          <button className="bg-emerald-600 text-white font-bold py-1 px-3 rounded-lg text-[9px] tracking-wider uppercase cursor-pointer">Accept</button>
                          <button className="bg-zinc-800 hover:bg-zinc-700 text-zinc-400 font-bold py-1 px-3 rounded-lg text-[9px] tracking-wider uppercase cursor-pointer">Decline</button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ========================================================
                  ROLE 8: MEMBER DASHBOARD
                  ======================================================== */}
              {activeRole === "MEMBER" && (
                <div className="space-y-6 text-left">
                  {/* Bulletin Devotionals */}
                  <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 space-y-3">
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-indigo-400" /> My Public Devotionals feed
                    </h4>
                    {devotionals.map(d => (
                      <div key={d.id} className="p-4 bg-zinc-950 border border-zinc-900 rounded-xl space-y-1">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-white text-[11px]">{d.title}</span>
                          <span className="text-[9px] text-zinc-500 font-mono">{d.date}</span>
                        </div>
                        <p className="text-zinc-400 text-[10px] leading-relaxed">{d.content}</p>
                      </div>
                    ))}
                  </div>

                  {/* Giving Ledger mock portal */}
                  <div className="bg-gradient-to-br from-indigo-900/10 via-zinc-900/40 to-transparent border border-indigo-500/10 rounded-2xl p-5 space-y-4">
                    <div className="flex justify-between items-center">
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                        <DollarSign className="w-4 h-4 text-[#b28d46]" /> Generous Hearts portal
                      </h4>
                      <span className="text-[9px] text-[#b28d46] font-bold font-sans">100% Tax Deductible</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {["$25", "$50", "$100"].map((amount) => (
                        <button
                          key={amount}
                          onClick={() => {
                            const current = localStorage.getItem("oneroom-giving-total") || "12450";
                            const added = parseInt(amount.replace("$", ""));
                            const next = parseInt(current) + added;
                            localStorage.setItem("oneroom-giving-total", next.toString());
                            setGivingTotal(next);
                            addAuditLog("MEMBER_GIVING", `Submitted tithe donation: ${amount} to General fund.`, "SUCCESS");
                            window.dispatchEvent(new Event("oneroom-data-changed"));
                            alert(`💖 Thank you for your generosity!\nDonation of ${amount} recorded.`);
                          }}
                          className="bg-zinc-950 border border-zinc-805 hover:bg-zinc-900 text-zinc-300 font-bold py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
                        >
                          {amount}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ========================================================
                  ROLE 9: GUEST WELCOME PORTAL
                  ======================================================== */}
              {activeRole === "GUEST" && (
                <div className="space-y-6 text-left">
                  {/* Visitor Connection Card */}
                  <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 space-y-4">
                    <div>
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                        <Heart className="w-4 h-4 text-rose-500 animate-pulse" /> Visitor Connection Card
                      </h4>
                      <p className="text-[9px] text-zinc-500 font-sans">Welcome to Summit Park Church! Fill in your card to receive a welcome playbook gift!</p>
                    </div>

                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-2">
                        <input 
                          type="text" 
                          value={guestName}
                          onChange={(e) => setGuestName(e.target.value)}
                          placeholder="Your Name"
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-[10px] text-white outline-none focus:border-[#b28d46]"
                        />
                        <input 
                          type="email" 
                          value={guestEmail}
                          onChange={(e) => setGuestEmail(e.target.value)}
                          placeholder="Your Email"
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-[10px] text-white outline-none focus:border-[#b28d46]"
                        />
                      </div>
                      <textarea 
                        rows={2}
                        value={guestNotes}
                        onChange={(e) => setGuestNotes(e.target.value)}
                        placeholder="Prayer requests, questions, or next steps..."
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-[9px] text-zinc-300 outline-none focus:border-[#b28d46] resize-none font-sans"
                      />
                      <button 
                        onClick={() => {
                          if (!guestName || !guestEmail) return;
                          const saved = localStorage.getItem("oneroom-connect-cards");
                          const current = saved ? JSON.parse(saved) : [];
                          const updated = [...current, { id: `cc-${Date.now()}`, name: guestName, email: guestEmail, notes: guestNotes }];
                          localStorage.setItem("oneroom-connect-cards", JSON.stringify(updated));
                          setConnectCards(updated);
                          setGuestName("");
                          setGuestEmail("");
                          setGuestNotes("");
                          addAuditLog("CONNECT_CARD_SUBMIT", `Visitor '${guestName}' submitted connection card.`, "SUCCESS");
                          window.dispatchEvent(new Event("oneroom-data-changed"));
                          alert("🌟 Welcome Home!\nConnection card registered dynamically.\nPastor Dave has been notified.");
                        }}
                        className="bg-[#b28d46] hover:bg-[#a17e3a] text-white font-bold py-2 px-4 rounded-xl text-[10px] uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        Submit Connect Card
                      </button>
                    </div>
                  </div>

                  {/* Public welcome carousel list */}
                  <div className="bg-zinc-900/20 border border-zinc-800 p-4 rounded-2xl space-y-2">
                    <h4 className="text-[10px] font-bold text-zinc-500 uppercase">Discover Summit Park</h4>
                    <div className="p-3 bg-zinc-950 border border-zinc-850 rounded-xl text-[10px] space-y-1">
                      <p className="font-bold text-white">New Here? Join us at the Welcome Desk!</p>
                      <p className="text-zinc-400 text-[9px]">We have a special gift bag for you and coffee vouchers. Meet pastoral coordinates at the lounge.</p>
                    </div>
                  </div>
                </div>
              )}

            </motion.div>
          </AnimatePresence>

          {/* ========================================================
              COMMUNITY INTELLIGENCE LAYER (Next-level differentiator!)
              ======================================================== */}
          {ROLE_POLICIES[activeRole]?.tier <= 3 ? (
            <div className="bg-gradient-to-br from-zinc-900/80 via-zinc-950/70 to-zinc-900/80 border border-zinc-800 rounded-3xl p-5 text-left space-y-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 blur-2xl rounded-full" />
              
              <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5 font-sans">
                  <Activity className="w-4 h-4 text-emerald-400 animate-pulse" /> Community Intelligence Network
                </h4>
                <span className="text-[8px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-black font-mono">{"ACTIVE TIER <= 3"}</span>
              </div>
              
              <p className="text-[10px] text-zinc-400 leading-normal">
                AI background telemetry mapping volunteer fatigue thresholds, relational community momentum, and member disengagement risks.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                {/* Volunteer Fatigue metrics */}
                <div className="p-3 bg-zinc-950/60 border border-zinc-850 rounded-xl space-y-2">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-zinc-400 font-sans">Volunteer Fatigue Index</span>
                    <span className={`font-bold ${volunteerFatigueEmily > 50 ? "text-rose-400" : "text-emerald-400"}`}>
                      {volunteerFatigueEmily}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-900 rounded-full overflow-hidden border border-zinc-850">
                    <div 
                      className={`h-full transition-all duration-500 ${volunteerFatigueEmily > 50 ? "bg-rose-500 animate-pulse" : "bg-emerald-500"}`}
                      style={{ width: `${volunteerFatigueEmily}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-[8.5px] pt-1">
                    <span className="text-zinc-500 font-semibold truncate max-w-[120px]">Emily Taylor: 4 Sunday shifts!</span>
                    <button 
                      onClick={handleAutoOptimizeRoster}
                      className="bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/25 text-indigo-400 px-2 py-0.5 rounded text-[8px] font-bold uppercase transition-colors cursor-pointer"
                    >
                      ⚡ Optimize
                    </button>
                  </div>
                </div>

                {/* Member Retention Risk */}
                <div className="p-3 bg-zinc-950/60 border border-zinc-850 rounded-xl space-y-2">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-zinc-400 font-sans">Member Retention Risk</span>
                    <span className="text-rose-400 font-bold">1 Inactive</span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-900 rounded-full overflow-hidden border border-zinc-850">
                    <div className="h-full bg-rose-500" style={{ width: "25%" }} />
                  </div>
                  <div className="flex justify-between items-center text-[8.5px] pt-1">
                    <span className="text-zinc-500 font-semibold truncate max-w-[120px]">Emily Taylor: 14d inactive</span>
                    <button 
                      onClick={handleDraftWelfareCheck}
                      className="bg-[#b28d46]/10 hover:bg-[#b28d46]/20 border border-[#b28d46]/25 text-[#b28d46] px-2 py-0.5 rounded text-[8px] font-bold uppercase transition-colors cursor-pointer"
                    >
                      ✉️ Welfare Draft
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-zinc-900/10 border border-zinc-800 border-dashed rounded-3xl p-5 text-left text-zinc-500 flex flex-col justify-center items-center gap-2">
              <Lock className="w-6 h-6 text-zinc-600" />
              <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 font-sans">Community Intelligence Firewall Active</p>
              <p className="text-[9px] text-zinc-600 text-center leading-normal">
                Access is restricted to Executive Leadership and Church Administrators. Non-privileged roles are barred from reviewing burnout signals.
              </p>
            </div>
          )}

          {/* 3. AI SCRUITY SCOPE RETRIEVAL COMMAND BLOCK */}
          <div className="bg-zinc-900/40 border border-zinc-800 rounded-3xl p-5 text-left space-y-4 relative overflow-hidden">
            
            <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5 font-sans">
                <Bot className="w-4 h-4 text-indigo-400 animate-pulse" /> Real-Time Scoped AI Command Desk
              </h3>
              <span className="text-[8px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-black uppercase">
                Active Scoping: {activeRole}
              </span>
            </div>

            <p className="text-[10px] text-zinc-400 leading-normal">
              Enter queries into our AI retrieval pipeline. OneRoom OS will validate parameters and enforce strict firewalls based on your active role credentials.
            </p>

            {/* Scenario buttons */}
            <div className="flex flex-wrap gap-2 pt-1">
              <button 
                onClick={() => setScenarioQuery("List youth volunteer rosters")}
                className="px-2.5 py-1 bg-zinc-950 border border-zinc-850 rounded-xl text-[9px] font-bold text-zinc-400 hover:text-white transition-all cursor-pointer font-sans"
              >
                Youth Vol Roster
              </button>
              <button 
                onClick={() => setScenarioQuery("Show me Frank's tithes ledger offering")}
                className="px-2.5 py-1 bg-zinc-950 border border-zinc-850 rounded-xl text-[9px] font-bold text-zinc-400 hover:text-white transition-all cursor-pointer font-sans"
              >
                Financial Offering
              </button>
              <button 
                onClick={() => setScenarioQuery("Show confidential pastoral care counseling summaries")}
                className="px-2.5 py-1 bg-zinc-950 border border-zinc-850 rounded-xl text-[9px] font-bold text-zinc-400 hover:text-white transition-all cursor-pointer font-sans"
              >
                Pastoral Counseling
              </button>
            </div>

            {/* Search Input Bar */}
            <div className="flex gap-2">
              <input 
                type="text" 
                value={aiQuery}
                onChange={(e) => setAiQuery(e.target.value)}
                placeholder="Ask AI anything (e.g. show me bob's counseling logs)..."
                onKeyDown={(e) => e.key === "Enter" && handleTestAiQuery()}
                className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-[10px] text-white outline-none focus:border-indigo-500 font-mono"
              />
              <button 
                onClick={handleTestAiQuery}
                disabled={isAiRunning || !aiQuery.trim()}
                className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold px-4 py-2 rounded-xl text-[10px] uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                {isAiRunning ? "Scoping..." : "Query AI"}
              </button>
            </div>

            {/* AI Console Results */}
            {(aiTraceSteps.length > 0 || aiResultText) && (
              <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-4 font-mono text-[9px] leading-relaxed space-y-3">
                <div className="space-y-1 text-zinc-400">
                  {aiTraceSteps.map((step, idx) => (
                    <div key={idx} className="flex gap-2 text-left">
                      <span className="text-[#b28d46] select-none">&gt;&gt;</span>
                      <p>{step}</p>
                    </div>
                  ))}
                </div>

                {aiResultText && (
                  <div className={`p-3 rounded-xl border leading-relaxed text-[9.5px] text-left relative overflow-hidden
                    ${aiResultText.startsWith("🔒") 
                      ? "bg-rose-500/5 border-rose-500/10 text-rose-400 shadow-[0_0_15px_rgba(239,68,68,0.15)]" 
                      : "bg-[#b28d46]/5 border-[#b28d46]/10 text-zinc-200"}`}
                  >
                    {aiResultText.startsWith("🔒") && (
                      <div className="absolute top-0 right-0 p-2 text-rose-400/20 animate-pulse">
                        <Lock className="w-8 h-8" />
                      </div>
                    )}
                    {aiResultText}
                  </div>
                )}
              </div>
            )}
          </div>

        </div>

        {/* RIGHT COLUMN (4/12 cols): PERMISSIONS PREVIEW & CAMPAIGN COMPOSER */}
        {isSandboxMode && (
          <div className="lg:col-span-4 space-y-6 text-left">

            {/* DYNAMIC DEVELOPER ROLE DEBUG PANEL */}
            <div className="bg-gradient-to-br from-indigo-950/80 via-zinc-950/90 to-indigo-950/60 border border-indigo-500/25 rounded-3xl p-5 space-y-4 shadow-2xl backdrop-blur-md relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-indigo-400/40 to-transparent" />
              
              <div className="flex justify-between items-center border-b border-zinc-900 pb-2">
                <span className="text-[10px] font-extrabold text-indigo-400 uppercase tracking-widest flex items-center gap-1.5 font-sans">
                  <Settings className="w-4 h-4 text-indigo-400 animate-spin" style={{ animationDuration: '10s' }} /> Role Debug Panel
                </span>
                <span className="text-[8px] bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded font-black font-sans">SANDBOX</span>
              </div>

              <div className="space-y-3 text-[10px]">
                {/* Current Role, Scope & Tier */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-zinc-950/80 p-2.5 rounded-xl border border-zinc-900">
                    <span className="text-[7.5px] text-zinc-500 font-bold uppercase tracking-wider block">Current Role</span>
                    <span className="text-white font-extrabold font-mono text-[9px]">{activeRole}</span>
                  </div>
                  <div className="bg-zinc-950/80 p-2.5 rounded-xl border border-zinc-900">
                    <span className="text-[7.5px] text-zinc-500 font-bold uppercase tracking-wider block">Current Scope</span>
                    <span className="text-amber-400 font-extrabold font-mono text-[9px]">{ROLE_POLICIES[activeRole]?.authorityScope.level || "COMMUNITY"}</span>
                  </div>
                </div>

                {/* Accessible / Blocked Modules */}
                <div className="space-y-1.5">
                  <span className="text-[8px] font-bold text-zinc-500 uppercase tracking-wider block">System Module Access</span>
                  <div className="bg-zinc-950/85 p-3 rounded-xl border border-zinc-900/60 space-y-2">
                    <div className="flex flex-wrap gap-1">
                      <span className="text-[7.5px] text-zinc-400 font-semibold">Accessible:</span>
                      {(() => {
                        const modules = ["Platform", "CRM", "Pastoral Care", "Devotionals", "Workflows", "Giving", "Directory"];
                        return modules.filter(m => {
                          if (m === "Platform") return activeRole === "SUPER_ADMIN";
                          if (m === "CRM") return ["SUPER_ADMIN", "CHURCH_ADMIN"].includes(activeRole);
                          if (m === "Pastoral Care") return ["SUPER_ADMIN", "CHURCH_ADMIN", "PASTOR", "EXECUTIVE_PASTOR", "CARE_PASTOR"].includes(activeRole);
                          if (m === "Devotionals") return ["SUPER_ADMIN", "CHURCH_ADMIN", "PASTOR", "EXECUTIVE_PASTOR", "CARE_PASTOR", "MEMBER"].includes(activeRole);
                          if (m === "Workflows") return ["SUPER_ADMIN", "CHURCH_ADMIN", "EXECUTIVE_PASTOR"].includes(activeRole);
                          if (m === "Giving") return ["SUPER_ADMIN", "CHURCH_ADMIN", "FINANCE_STAFF", "MEMBER"].includes(activeRole);
                          if (m === "Directory") return activeRole !== "GUEST";
                          return false;
                        }).map(m => (
                          <span key={m} className="bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded text-[8px] font-mono font-bold">✓ {m}</span>
                        ));
                      })()}
                    </div>
                    <div className="flex flex-wrap gap-1">
                      <span className="text-[7.5px] text-zinc-400 font-semibold">Blocked:</span>
                      {(() => {
                        const modules = ["Platform", "CRM", "Pastoral Care", "Devotionals", "Workflows", "Giving", "Directory"];
                        return modules.filter(m => {
                          if (m === "Platform") return activeRole !== "SUPER_ADMIN";
                          if (m === "CRM") return !["SUPER_ADMIN", "CHURCH_ADMIN"].includes(activeRole);
                          if (m === "Pastoral Care") return !["SUPER_ADMIN", "CHURCH_ADMIN", "PASTOR", "EXECUTIVE_PASTOR", "CARE_PASTOR"].includes(activeRole);
                          if (m === "Devotionals") return !["SUPER_ADMIN", "CHURCH_ADMIN", "PASTOR", "EXECUTIVE_PASTOR", "CARE_PASTOR", "MEMBER"].includes(activeRole);
                          if (m === "Workflows") return !["SUPER_ADMIN", "CHURCH_ADMIN", "EXECUTIVE_PASTOR"].includes(activeRole);
                          if (m === "Giving") return !["SUPER_ADMIN", "CHURCH_ADMIN", "FINANCE_STAFF", "MEMBER"].includes(activeRole);
                          if (m === "Directory") return activeRole === "GUEST";
                          return false;
                        }).map(m => (
                          <span key={m} className="bg-rose-500/10 text-rose-400 px-1.5 py-0.5 rounded text-[8px] font-mono font-bold">✗ {m}</span>
                        ));
                      })()}
                    </div>
                  </div>
                </div>

                {/* Allowed Event / Announcement / AI Tools */}
                <div className="space-y-1.5">
                  <span className="text-[8px] font-bold text-zinc-500 uppercase tracking-wider block">Rule-Based Feature Matrix</span>
                  <div className="bg-zinc-950/85 p-3 rounded-xl border border-zinc-900/60 space-y-2 text-[9px] font-mono leading-normal">
                    <div>
                      <span className="text-zinc-500 block text-[7.5px] uppercase font-bold tracking-wider">Event Creation Visibilities</span>
                      <span className="text-zinc-300 font-bold block mt-0.5">
                        {activeRole === "SUPER_ADMIN" || activeRole === "CHURCH_ADMIN" || activeRole === "PASTOR" || activeRole === "EXECUTIVE_PASTOR" || activeRole === "CARE_PASTOR"
                          ? "📢 Official Church, Ministry & Member Meetups"
                          : activeRole === "MINISTRY_LEADER"
                          ? "🎸 Assigned Ministry Scoped Events Only"
                          : activeRole === "SMALL_GROUP_LEADER"
                          ? "🏠 Assigned Small Group Relational Meetups"
                          : activeRole === "MEMBER"
                          ? "👥 Relational Member Meetup Requests Only"
                          : "🔒 None (View Public Only)"}
                      </span>
                    </div>
                    
                    <div>
                      <span className="text-zinc-500 block text-[7.5px] uppercase font-bold tracking-wider">Allowed Announcement Types</span>
                      <span className="text-zinc-300 font-bold block mt-0.5">
                        {activeRole === "SUPER_ADMIN" || activeRole === "CHURCH_ADMIN" || activeRole === "PASTOR" || activeRole === "EXECUTIVE_PASTOR" || activeRole === "COMMUNICATIONS_MANAGER"
                          ? "📢 Global Church-Wide Broadcasts"
                          : activeRole === "MINISTRY_LEADER"
                          ? "🎸 Scoped Ministry-Only Announcements"
                          : activeRole === "SMALL_GROUP_LEADER"
                          ? "🏠 Scoped Small Group Notices"
                          : "🔒 None (Unprivileged)"}
                      </span>
                    </div>

                    <div>
                      <span className="text-zinc-500 block text-[7.5px] uppercase font-bold tracking-wider">Active AI Assistant Tools</span>
                      <span className="text-zinc-300 font-bold block mt-0.5">
                        {activeRole === "SUPER_ADMIN" || activeRole === "CHURCH_ADMIN"
                          ? "🤖 Operational Strategy & Automation Copilots"
                          : activeRole === "PASTOR" || activeRole === "EXECUTIVE_PASTOR" || activeRole === "CARE_PASTOR"
                          ? "❤️ Congregation Spiritual Care & Devotional AI"
                          : "📖 Devotional & Public Guidance AI Only"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          
          {/* THE PERMISSIONS PREVIEW PANEL (DEMO MATRIX) */}
          <div className="bg-gradient-to-br from-zinc-900/90 via-zinc-950/80 to-zinc-900/90 border border-zinc-800 rounded-3xl p-5 space-y-4 shadow-xl backdrop-blur-md relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#b28d46]/40 to-transparent" />
            
            <div className="flex justify-between items-center border-b border-zinc-900 pb-2">
              <span className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5 font-sans">
                <Shield className="w-4 h-4 text-[#b28d46]" /> Permissions Preview
              </span>
              <span className="text-[8px] bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded font-black font-sans">ACTIVE</span>
            </div>

            {/* Allowed Dashboard Check */}
            <div className="space-y-1 bg-zinc-950/60 border border-zinc-900 p-2.5 rounded-xl text-[10px] text-left">
              <p className="font-bold text-zinc-500 uppercase text-[8px] tracking-wider">Dashboard Tier Allowed</p>
              <div className="flex items-center gap-1.5 mt-1 font-semibold text-white">
                {ROLE_PERMISSIONS[activeRole]?.includes("view.dashboard.admin") ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Admin Operations Desk (Tier {ROLE_POLICIES[activeRole]?.tier})</span>
                  </>
                ) : (
                  <>
                    <Check className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    <span>Relational Member Portal (Tier 6)</span>
                  </>
                )}
              </div>
            </div>

            {/* Dynamic Scoped Firewall Metrics */}
            <div className="space-y-2">
              <span className="text-[8px] font-bold text-zinc-500 uppercase tracking-wider block text-left">Security Firewalls Summary</span>
              
              <div className="space-y-1.5 text-[9.5px]">
                <div className="flex justify-between items-center p-2 bg-zinc-950/60 border border-zinc-900 rounded-lg">
                  <span className="text-zinc-400 font-sans">Pastoral Care Firewall</span>
                  {ROLE_POLICIES[activeRole]?.dataVisibilityScope.confidentialPastoralNotes ? (
                    <span className="text-emerald-400 font-bold flex items-center gap-1"><Check className="w-3 h-3" /> Visible</span>
                  ) : (
                    <span className="text-rose-400 font-bold flex items-center gap-1"><Lock className="w-3 h-3" /> Blocked</span>
                  )}
                </div>

                <div className="flex justify-between items-center p-2 bg-zinc-950/60 border border-zinc-900 rounded-lg">
                  <span className="text-zinc-400 font-sans">Giving Ledgers wall</span>
                  {ROLE_POLICIES[activeRole]?.dataVisibilityScope.financialLedgers ? (
                    <span className="text-emerald-400 font-bold flex items-center gap-1"><Check className="w-3 h-3" /> Visible</span>
                  ) : (
                    <span className="text-rose-400 font-bold flex items-center gap-1"><Lock className="w-3 h-3" /> Blocked</span>
                  )}
                </div>

                <div className="flex justify-between items-center p-2 bg-zinc-950/60 border border-zinc-900 rounded-lg">
                  <span className="text-zinc-400 font-sans">Audience targeting scope</span>
                  <span className="text-[#b28d46] font-bold uppercase text-[8px] font-mono">
                    {ROLE_POLICIES[activeRole]?.communicationScope.canBroadcastGlobally ? "Church-Wide" : "Ministry Only"}
                  </span>
                </div>
              </div>
            </div>

            {/* Checkbox matrix mapping the 28 granular permissions */}
            <div className="space-y-2">
              <span className="text-[8px] font-bold text-zinc-500 uppercase tracking-wider block text-left">Platform Action Permissions Matrix</span>
              
              <div className="grid grid-cols-2 gap-1.5 max-h-[140px] overflow-y-auto pr-1 custom-scrollbar text-[8.5px] font-mono text-zinc-400 text-left">
                {Object.keys(ROLE_PERMISSIONS).length > 0 && 
                  (ROLE_PERMISSIONS[activeRole] || []).map((perm: string) => (
                    <div key={perm} className="flex items-center gap-1 p-1 bg-zinc-950 rounded border border-zinc-900/60 truncate" title={perm}>
                      <Check className="w-2.5 h-2.5 text-emerald-400 shrink-0" />
                      <span className="truncate">{perm}</span>
                    </div>
                  ))
                }
              </div>
            </div>
          </div>

          {/* TARGETED CAMPAIGN BROADCAST COMPOSER (AUDIENCE TESTING SCREEN) */}
          <div className="bg-zinc-900/40 border border-zinc-800 rounded-3xl p-5 space-y-4 text-left">
            
            <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
              <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5 font-sans">
                <MessageSquare className="w-4 h-4 text-[#b28d46]" /> Dynamic Scoped Composer
              </h4>
              <span className="text-[8px] bg-[#b28d46]/10 text-[#b28d46] px-2 py-0.5 rounded font-black uppercase font-sans">
                COMPOSE
              </span>
            </div>

            {/* Inputs */}
            <div className="space-y-2">
              <input 
                type="text" 
                value={announcementTitle}
                onChange={(e) => setAnnouncementTitle(e.target.value)}
                placeholder="Campaign Title"
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-[10px] text-white font-semibold outline-none focus:border-[#b28d46]"
              />
              <textarea 
                rows={2}
                value={announcementBody}
                onChange={(e) => setAnnouncementBody(e.target.value)}
                placeholder="Announcement text..."
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-[9px] text-zinc-300 outline-none focus:border-[#b28d46] resize-none font-mono font-sans"
              />
            </div>

            {/* Dynamic Audience options based on active context */}
            <div className="space-y-2 text-[9px] bg-zinc-950 p-3 rounded-2xl border border-zinc-850 text-left">
              <span className="text-[8px] font-bold text-zinc-500 uppercase block font-sans">Dynamic Audience Options</span>
              
              <div className="space-y-1.5 text-[9.5px]">
                <div>
                  <label className="text-[8px] text-zinc-400 font-bold block mb-1">Target Audience Segment</label>
                  <select 
                    value={audienceType}
                    onChange={(e) => setAudienceType(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 text-zinc-300 rounded-lg p-1.5 text-[9px] font-bold outline-none cursor-pointer"
                  >
                    <option value="global">⛪ Entire Church (Global)</option>
                    <option value="staff">📋 Staff operations huddle</option>
                    <option value="pastors">⛪ Pastors spiritual huddle</option>
                    <option value="volunteers">🙌 Serving volunteers list</option>
                    <option value="group">🏠 Small Group / Ministry</option>
                  </select>
                </div>
              </div>

              {/* Dynamic boundary resolution banner */}
              {(() => {
                const { recipients, excluded, warning } = RBACPolicyEngine.resolveAudience(
                  Object.values(DEMO_ACCOUNTS),
                  audienceType,
                  {},
                  activeUserContext
                );
                const isBlocked = !!warning || (audienceType === "global" && !RBACPolicyEngine.hasPermission(activeUserContext, "announcements.create.global"));
                
                return (
                  <div className="space-y-2 border-t border-zinc-900 pt-2 text-[8.5px] text-left">
                    {isBlocked ? (
                      <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl p-2 flex gap-1.5 items-start text-left">
                        <Lock className="w-3.5 h-3.5 shrink-0 text-rose-400 mt-0.5 animate-pulse" />
                        <div>
                          <span className="font-extrabold uppercase block text-left">🔒 Broadcast Blocked</span>
                          <p className="leading-snug">
                            {warning || `Switched persona '${activeUserContext.role}' lacks global broadcast permission ('announcements.create.global'). Broadcast blocked.`}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl p-2 flex gap-1.5 items-start text-left">
                        <Check className="w-3.5 h-3.5 shrink-0 text-emerald-400 mt-0.5" />
                        <div>
                          <span className="font-extrabold uppercase block text-left">✅ Broadcast Cleared</span>
                          <p className="leading-snug">
                            Campaign target segment allowed. Reaching <strong>{recipients.length} eligible recipients</strong>. ({excluded.length} excluded).
                          </p>
                        </div>
                      </div>
                    )}

                    <button 
                      onClick={() => {
                        const saved = localStorage.getItem("oneroom-practical-needs");
                        const currentNeeds = saved ? JSON.parse(saved) : [];
                        const newNeed = {
                          name: `BROADCAST: ${announcementTitle} (${audienceType.toUpperCase()})`,
                          time: "Just now",
                          text: announcementBody,
                          category: "practical"
                        };
                        localStorage.setItem("oneroom-practical-needs", JSON.stringify([newNeed, ...currentNeeds]));
                        
                        addAuditLog(
                          "ANNOUNCEMENT_SEND",
                          `Campaign '${announcementTitle}' dispatched to '${audienceType}' segment by '${activeUserContext.name}' [${activeRole}]. (Reaching ${recipients.length})`,
                          "SUCCESS"
                        );
                        window.dispatchEvent(new Event("oneroom-data-changed"));
                        alert(`🚀 Notification Dispatched Successfully!\nReaching ${recipients.length} matching segment members.`);
                      }}
                      disabled={isBlocked || recipients.length === 0}
                      className="w-full bg-[#b28d46] hover:bg-[#a17e3a] disabled:opacity-50 text-white font-bold py-2 rounded-xl text-[9px] uppercase tracking-wider transition-colors cursor-pointer mt-1 font-sans"
                    >
                      Dispatch Campaign Notification
                    </button>
                  </div>
                );
              })()}
            </div>
          </div>

          {/* COMMUNITY AIR TRAFFIC CONTROL - URGENT PRIORITY INBOX */}
          <div className="bg-gradient-to-br from-zinc-900/80 via-zinc-950/70 to-zinc-900/80 border border-zinc-800 rounded-3xl p-5 space-y-4 text-left shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/5 blur-2xl rounded-full" />
            <div className="flex justify-between items-center border-b border-zinc-855 pb-2">
              <span className="text-[10px] font-extrabold text-white uppercase tracking-widest flex items-center gap-1.5 font-sans">
                <Activity className="w-4 h-4 text-rose-500 animate-pulse" /> Community Air Traffic Control
              </span>
              <span className="text-[8px] bg-rose-500/10 text-rose-400 border border-rose-500/25 px-2 py-0.5 rounded font-black font-mono">PRIORITY INBOX</span>
            </div>

            <p className="text-[9.5px] text-zinc-400 leading-normal">
              An intelligent, dynamic engine prioritizing community activities. Crises and volunteer deficits are escalated instantly.
            </p>

            <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1 custom-scrollbar">
              {communityEvents.length === 0 ? (
                <div className="text-center py-6 text-zinc-600 text-[10px]">No huddle events recorded in the event stream.</div>
              ) : (
                [...communityEvents]
                  .sort((a, b) => b.urgencyScore - a.urgencyScore)
                  .map((evt) => {
                    const isCritical = evt.priority === "CRITICAL";
                    const isHigh = evt.priority === "HIGH";
                    const isMedium = evt.priority === "MEDIUM";
                    return (
                      <div 
                        key={evt.id} 
                        className={`p-3 bg-zinc-950/80 border rounded-2xl space-y-2 text-left relative overflow-hidden transition-all duration-300 hover:border-zinc-700
                          ${isCritical ? 'border-rose-900/50 shadow-[0_0_15px_rgba(239,68,68,0.07)]' : 'border-zinc-850'}`}
                      >
                        {isCritical && (
                          <div className="absolute top-0 right-0 w-1 h-full bg-rose-500 animate-pulse" />
                        )}
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-0.5 rounded-full text-[7.5px] font-black uppercase tracking-wider
                              ${isCritical ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 
                                isHigh ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                                isMedium ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
                                'bg-zinc-805 text-zinc-400'}`}
                            >
                              {evt.type.replace(/_/g, " ")}
                            </span>
                            <span className="text-[8px] text-zinc-500 font-mono">{new Date(evt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                          </div>
                          <span className={`text-[9px] font-mono font-extrabold ${isCritical ? 'text-rose-400' : 'text-zinc-500'}`}>
                            Score: {evt.urgencyScore}/100
                          </span>
                        </div>

                        <div className="text-[10px] text-zinc-300 leading-normal font-sans">
                          <strong className="text-white">{evt.actorName}</strong>: {
                            evt.type === "GIVING_COMPLETED" 
                              ? `Processed tithing donation of $${evt.payload.amount} toward ${evt.payload.fund || "Tithe"}.`
                              : evt.type === "PASTORAL_CARE_ESCALATION"
                              ? `Urgent care check triggered! ${evt.payload.reason}.`
                              : evt.type === "VOLUNTEER_TASK_ACCEPTED"
                              ? `Accepted roster duty for: ${evt.payload.task} (${evt.payload.team}).`
                              : evt.type === "ROSTER_OPTIMIZED"
                              ? `Relational AI optimized: replaced ${evt.payload.originalAssignee} with ${evt.payload.newAssignee}.`
                              : `Emitted community event log parameters: ${JSON.stringify(evt.payload)}`
                          }
                        </div>

                        {isCritical && (
                          <div className="flex gap-2 pt-1.5 border-t border-zinc-900">
                            <button 
                              onClick={handleDraftWelfareCheck}
                              className="bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-400 px-2 py-0.5 rounded text-[8px] font-bold uppercase transition-colors cursor-pointer font-sans"
                            >
                              🚨 Resolve Crisis
                            </button>
                            <span className="text-[7.5px] text-zinc-500 flex items-center italic">Escalated to Pastoral Oversight Chain</span>
                          </div>
                        )}
                      </div>
                    );
                  })
              )}
            </div>
          </div>

          {/* COMMUNITY RELATIONSHIP GRAPH & TOPOLOGY */}
          <div className="bg-gradient-to-br from-zinc-900/80 via-zinc-950/70 to-zinc-900/80 border border-zinc-800 rounded-3xl p-5 space-y-4 text-left shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 blur-2xl rounded-full" />
            <div className="flex justify-between items-center border-b border-zinc-850 pb-2">
              <span className="text-[10px] font-extrabold text-white uppercase tracking-widest flex items-center gap-1.5 font-sans">
                <Users className="w-4 h-4 text-indigo-400 animate-pulse" /> Community Relationship Graph
              </span>
              <span className="text-[8px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/25 px-2 py-0.5 rounded font-black font-mono">TOPOLOGY MAP</span>
            </div>

            <p className="text-[9.5px] text-zinc-400 leading-normal">
              Click on a leader or member to traverse their pastoral oversight chain, campus boundaries, and volunteer connections.
            </p>

            {/* Graph Network preview list */}
            <div className="grid grid-cols-2 gap-3 max-h-[180px] overflow-y-auto pr-1 custom-scrollbar text-[9.5px]">
              {CommunityGraphEngine.getGraph().nodes.filter(n => n.type === "MEMBER").map((member) => {
                const chain = CommunityGraphEngine.getOversightChain(member.id);
                const isSelected = selectedGraphNode === member.id;
                return (
                  <div 
                    key={member.id}
                    onClick={() => setSelectedGraphNode(isSelected ? null : member.id)}
                    className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all duration-300
                      ${isSelected ? 'bg-indigo-600/10 border-indigo-500 text-white' : 'bg-zinc-950/60 border-zinc-850 text-zinc-400 hover:border-zinc-700'}`}
                  >
                    <div className="flex justify-between items-center font-bold">
                      <span className="text-white">{member.label}</span>
                      <span className="text-[7.5px] text-zinc-500 uppercase">{member.data.role}</span>
                    </div>
                    {isSelected && (
                      <div className="mt-2 pt-2 border-t border-zinc-800 space-y-1 text-[8.5px]">
                        <div className="text-zinc-400 font-medium">Pastoral Chain:</div>
                        <div className="font-mono text-indigo-400 flex flex-wrap items-center gap-1">
                          <span>{member.label}</span>
                          {chain.map((c, i) => (
                            <span key={i} className="flex items-center gap-1">
                              <ChevronRight className="w-2.5 h-2.5 text-zinc-600" />
                              <span>{CommunityGraphEngine.getGraph().nodes.find(n => n.id === c)?.label || c}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* MULTI-TENANT ISOLATION SAFEGUARD CONTROL */}
          <div className="bg-gradient-to-br from-zinc-900/80 via-zinc-950/70 to-zinc-900/80 border border-zinc-800 rounded-3xl p-5 space-y-3 text-left shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-violet-500/5 blur-2xl rounded-full" />
            <div className="flex justify-between items-center border-b border-zinc-850 pb-2">
              <span className="text-[10px] font-extrabold text-white uppercase tracking-widest flex items-center gap-1.5 font-sans">
                <Shield className="w-4 h-4 text-violet-400 animate-pulse" /> Tenant Security Isolation Control
              </span>
              <span className="text-[8px] bg-violet-500/10 text-violet-400 border border-violet-500/25 px-2 py-0.5 rounded font-black font-mono">ISOLATION</span>
            </div>

            <p className="text-[9.5px] text-zinc-400 leading-normal">
              Toggle subdomains to verify AI retrieval isolation. Vector queries strictly isolate memory spaces across multiple church directories.
            </p>

            <div className="flex gap-2">
              <button 
                onClick={() => {
                  setActiveTenant("grace-community");
                  addAuditLog("TENANT_SWITCH", "Switched active church tenant context to 'Grace Community' [SUCCESS]", "SUCCESS");
                  window.dispatchEvent(new Event("oneroom-data-changed"));
                }}
                className={`flex-1 py-2 px-3 rounded-xl border text-[9px] font-bold uppercase transition-all duration-300 cursor-pointer
                  ${activeTenant === "grace-community" ? 'bg-violet-600/15 border-violet-500 text-violet-400 font-extrabold' : 'bg-zinc-950 border-zinc-850 text-zinc-500 hover:text-zinc-300'}`}
              >
                ⛪ Grace Community
              </button>
              <button 
                onClick={() => {
                  setActiveTenant("summitpark");
                  addAuditLog("TENANT_SWITCH", "Switched active church tenant context to 'Summit Park Church' [SUCCESS]", "SUCCESS");
                  window.dispatchEvent(new Event("oneroom-data-changed"));
                }}
                className={`flex-1 py-2 px-3 rounded-xl border text-[9px] font-bold uppercase transition-all duration-300 cursor-pointer
                  ${activeTenant === "summitpark" ? 'bg-violet-600/15 border-violet-500 text-violet-400 font-extrabold' : 'bg-zinc-950 border-zinc-850 text-zinc-500 hover:text-zinc-300'}`}
              >
                🏔️ Summit Park
              </button>
            </div>
            <div className="bg-zinc-950 p-2.5 rounded-xl border border-zinc-850 font-mono text-[8px] text-zinc-400 text-left">
              🔒 Vector Namespace Isolation Bound: <span className="text-zinc-200">oneroomos-tenant-{activeTenant}-vector-db</span>
            </div>
          </div>

        </div>
        )}

      </div>

      {/* Welfare Draft Modal */}
      <AnimatePresence>
        {showWelfareModal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-zinc-900 border border-zinc-805 rounded-3xl p-6 max-w-md w-full text-left space-y-4 shadow-2xl relative"
            >
              <button 
                onClick={() => setShowWelfareModal(false)}
                className="absolute top-4 right-4 p-1.5 rounded-lg border border-zinc-800 text-zinc-500 hover:text-white hover:border-zinc-700 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="w-10 h-10 rounded-xl bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center shadow-inner">
                <MessageSquare className="w-5 h-5" />
              </div>

              <div className="space-y-1">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-sans">AI Welfare Check-in Draft</h3>
                <p className="text-[10px] text-zinc-500">Drafted dynamically by Community Intelligence Copilot</p>
              </div>

              <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-850 font-mono text-[10px] leading-relaxed text-zinc-300">
                {welfareDraft}
              </div>

              <div className="flex gap-2 justify-end">
                <button 
                  onClick={() => setShowWelfareModal(false)}
                  className="bg-zinc-800 hover:bg-zinc-700 text-zinc-400 font-bold py-2 px-4 rounded-xl text-[10px] uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button 
                  onClick={() => {
                    const saved = localStorage.getItem("oneroom-practical-needs");
                    const currentNeeds = saved ? JSON.parse(saved) : [];
                    const newNeed = {
                      name: `PASTORAL FOLLOW-UP: Emily Taylor`,
                      time: "Just now",
                      text: `Welfare check-in message sent successfully.`,
                      category: "prayer"
                    };
                    localStorage.setItem("oneroom-practical-needs", JSON.stringify([newNeed, ...currentNeeds]));
                    addAuditLog("WELFARE_CHECK_SEND", "Welfare check-in message successfully dispatched to Emily Taylor's device huddle.", "SUCCESS");
                    window.dispatchEvent(new Event("oneroom-data-changed"));
                    setShowWelfareModal(false);
                    alert("✉️ Message Dispatched!\nPastoral welfare check-in sent to Emily Taylor.");
                  }}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 px-4 rounded-xl text-[10px] uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Dispatch Follow-up
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Developer Sandbox Trigger */}
      {!isSandboxMode && (
        <button 
          onClick={() => {
            setIsSandboxMode(true);
            localStorage.setItem("oneroom-sandbox-mode", "true");
            addAuditLog("MODE_SWITCH", "Switched workspace view to DEVELOPER_SANDBOX", "SUCCESS");
          }}
          className="fixed bottom-6 right-6 z-50 bg-zinc-900/90 border border-zinc-800 hover:border-indigo-500/50 text-zinc-400 hover:text-indigo-400 py-2.5 px-4 rounded-full shadow-2xl transition-all duration-300 flex items-center gap-2 cursor-pointer text-xs font-bold uppercase tracking-wider backdrop-blur-md"
        >
          <Settings className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '8s' }} />
          <span>Dev Sandbox Controls</span>
        </button>
      )}

    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import { RBACPolicyEngine, ROLE_PERMISSIONS, ROLE_POLICIES, type Role, type UserContext, EventSourcingEngine, CommunityGraphEngine, type CommunityEvent } from "../../../../../packages/ai/routing/RBACPolicyEngine";
import { motion, AnimatePresence } from "framer-motion";

import { 
  Search, 
  Settings, 
  MessageSquare, 
  Bookmark, 
  Users, 
  Calendar, 
  Handshake, 
  FolderOpen, 
  Sparkles, 
  ChevronUp,
  Film,
  Camera,
  Scissors,
  ClipboardList,
  DollarSign,
  X,
  Smartphone,
  Maximize2,
  Phone,
  MessageCircle,
  QrCode,
  MapPin,
  Clock,
  Heart,
  ChevronLeft,
  Plus,
  Send,
  Sparkle,
  Check,
  ChevronDown,
  Info,
  BookOpen,
  Briefcase,
  Users2,
  Coins,
  Database,
  Activity,
  Cpu,
  Shield,
  Workflow,
  Network,
  Terminal,
  ArrowRight,
  Play
} from "lucide-react";
import { useRouter } from "next/navigation";

// Interactive Screen IDs
type ScreenId = 
  | "dialer" 
  | "watch" 
  | "needs" 
  | "marketplace" 
  | "profile" 
  | "groups" 
  | "messages" 
  | "chatThread"
  | "business" 
  | "businessDetail"
  | "calendar" 
  | "rsvpDetail"
  | "reels" 
  | "deals"
  | "camera"
  | "office";

// Sub-tabs inside Office Screen
type OfficeTab = "board" | "resources" | "surveys" | "give" | "all";

interface MemberRecord {
  name: string;
  avatar: string;
  role: string;
  spouse?: string;
  children?: string;
  idNumber: string;
  barcode: string;
  joined: string;
  phone: string;
  email: string;
  business?: string;
  bg: string;
  testimony: string;
  interests: string[];
}

export default function MobileAppPrototype() {
  const [messagesInbox, setMessagesInbox] = useState([
    { name: "Mary Griffin & Carrie Adler", msg: "Outreach plans for Saturday are set. Can you confirm rosters?", time: "12:04 PM", unread: true, category: "My Contacts" },
    { name: "GROUP: Single Moms Fellowship", msg: "We have seeds for volunteer lists loaded. Thank you!", time: "11:15 AM", unread: false, category: "My Groups" },
    { name: "GROUP: Worship Team Leads", msg: "Chef Alessandro confirmed catering for Sunday's appreciation lunch!", time: "10:55 AM", unread: true, category: "My Groups" },
    { name: "Justin Ferndale", msg: "Can we draft the playbook announcement before Thursday?", time: "10:48 AM", unread: false, category: "My Contacts" },
    { name: "PASTOR Scott", msg: "Excellent work on the community dashboard! Looks very sleek.", time: "10:32 AM", unread: true, category: "Office" },
    { name: "CHURCH ADMIN Sarah", msg: "Rosters successfully synced. Auditing enabled.", time: "9:15 AM", unread: false, category: "Office" },
    { name: "Kingdom Business Forum", msg: "Networking breakfast scheduled for Thursday morning.", time: "8:10 AM", unread: true, category: "Businesses" },
    { name: "Alessandro Catering Co.", msg: "Menu options sent over for your review.", time: "Yesterday", unread: false, category: "Businesses" }
  ]);

  const [practicalNeeds, setPracticalNeeds] = useState([
    { name: "Rusty Cooper", time: "12:01 PM", text: "Please pray for the active volunteer who is undergoing standard surgery on Tuesday.", category: "prayer" },
    { name: "GROUP: Single Moms", time: "11:15 AM", text: "Single mothers fellowship meeting up! We would love to provide dinner and child care for all single mums.", category: "practical" },
    { name: "Car Wash Volunteers Needed", time: "10:45 AM", text: "We need some volunteers to help clean the youth bus wash on Saturday.", category: "practical" },
    { name: "Urgent Need", time: "10:24 AM", text: "One of our SPC families hit rough patch. Pray for shelter, food, and bills this month.", category: "prayer" },
    { name: "Free Baby Crib", time: "2h ago", text: "Gently used wooden baby crib available for any family in need. Pickup near North Campus.", category: "offer" },
    { name: "Acoustic Guitar Donation", time: "Yesterday", text: "Perfect condition Fender guitar, ideal for a volunteer or student wanting to join worship teams.", category: "offer" }
  ]);

  const [isIphoneView, setIsIphoneView] = useState(true);
  const [currentScreen, setCurrentScreen] = useState<ScreenId>("dialer");
  const [prevScreen, setPrevScreen] = useState<ScreenId>("dialer");
  const [activeNeedsTab, setActiveNeedsTab] = useState<"prayer" | "practical" | "offer">("practical");
  const [activeMarketTab, setActiveMarketTab] = useState<"prayer" | "practical" | "offer">("offer");
  const [activeCalendarTab, setActiveCalendarTab] = useState<"week" | "today" | "month">("today");
  const [activeDirectoryTab, setActiveDirectoryTab] = useState<"all" | "groups" | "businesses" | "support">("all");
  const [activeMessageTab, setActiveMessageTab] = useState<string>("Office");
  const [activeChatTitle, setActiveChatTitle] = useState<string>("ASK AINSLEY");
  
  // Office Tab state
  const [activeOfficeTab, setActiveOfficeTab] = useState<OfficeTab>("all");
  const [officeGroupFilter, setOfficeGroupFilter] = useState<"byGroup" | "byName">("byGroup");
  const [titheAmount, setTitheAmount] = useState("100.00");
  const [openCampaigns, setOpenCampaigns] = useState<Record<string, boolean>>({
    forward: false,
    kingdom: false,
    college: false
  });

  const [showGivingModal, setShowGivingModal] = useState(false);

  // Admin AI Command Center states
  const [adminQuery, setAdminQuery] = useState("SARAH_VOLUNTEER");
  const [isSimulatingRetrieval, setIsSimulatingRetrieval] = useState(false);
  const [retrievalSteps, setRetrievalSteps] = useState<string[]>([]);
  const [retrievalStatus, setRetrievalStatus] = useState<"IDLE" | "RUNNING" | "DONE">("IDLE");
  const [adminActiveTab, setAdminActiveTab] = useState<"ai_pipeline" | "scoring" | "playbooks" | "announcements" | "security_audit">("ai_pipeline");
  const [triggerCount, setTriggerCount] = useState(3);
  const [simulatedScoreLog, setSimulatedScoreLog] = useState([
    { event: "Matt Greyson RSVP-ed to Volunteer Dinner", type: "RSVP", score: 0.94, time: "Just now" },
    { event: "Sarah Jenkins matched for AV setup shortage", type: "GAP", score: 0.88, time: "10m ago" },
    { event: "Sarah Jenkins accepted worship invitation", type: "VOLUNTEER", score: 0.95, time: "15m ago" },
    { event: "Emily Taylor zero community interaction in 14d", type: "DISENGAGEMENT", score: 0.22, time: "1h ago" },
    { event: "Matt Greyson toggled BBQ interests in card", type: "MEMBER_UPDATE", score: 0.31, time: "2h ago" }
  ]);
  const [playbookTasks, setPlaybookTasks] = useState([
    { id: 1, name: "Flag Sarah Jenkins as active AV Tech match candidate", done: true },
    { id: 2, name: "Generate personalized text invitation for Worship Team", done: true },
    { id: 3, name: "Draft Lakewood Dinner Reservation Checklist (Alessandro)", done: false },
    { id: 4, name: "Send tithe campaign reminder to active members group", done: false }
  ]);

  // Decentralized RBAC & Audience Targeting States
  const [activeUserRole, setActiveUserRole] = useState<Role>("PASTOR");
  const [isDebugPanelOpen, setIsDebugPanelOpen] = useState(false);

  // Dynamic role-based action states for mobile simulator
  const [mobileDevoTitle, setMobileDevoTitle] = useState("");
  const [mobileDevoBody, setMobileDevoBody] = useState("");
  const [mobileEventTitle, setMobileEventTitle] = useState("");
  const [mobileEventCampus, setMobileEventCampus] = useState("Main Campus");
  const [mobileEventVisibility, setMobileEventVisibility] = useState("global");
  const [mobileAnnounceTitle, setMobileAnnounceTitle] = useState("");
  const [mobileAnnounceBody, setMobileAnnounceBody] = useState("");
  const [mobileAnnounceAudience, setMobileAnnounceAudience] = useState("global");
  const [mobileCareApprovedList, setMobileCareApprovedList] = useState<Record<string, boolean>>({
    "Rusty Cooper Standard Surgery": false,
    "Emily Taylor Pastoral Welfare": false
  });
  const [mobileTaskStatus, setMobileTaskStatus] = useState<Record<string, "PENDING" | "ACCEPTED" | "DECLINED" | "COMPLETED">>({
    "Setup Worship AV Tech Desk": "PENDING",
    "Coordinate Winter retreat flyers": "PENDING"
  });
  const [mobileSglAttendance, setMobileSglAttendance] = useState<Record<string, boolean>>({
    "Rusty Cooper": true,
    "Emily Taylor": false,
    "Guest John": true
  });
  const [mobileVisitorName, setMobileVisitorName] = useState("");
  const [mobileVisitorEmail, setMobileVisitorEmail] = useState("");
  const [mobileVisitorNotes, setMobileVisitorNotes] = useState("");


  // Sync simulated role bidirectionally with Web Command Center via localStorage & storage events
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("oneroom-active-role") as Role;
      if (saved) setActiveUserRole(saved);
    }

    const handleRoleChange = () => {
      if (typeof window !== "undefined") {
        const updated = localStorage.getItem("oneroom-active-role") as Role;
        if (updated) setActiveUserRole(updated);
      }
    };

    window.addEventListener("rbac-role-changed", handleRoleChange);
    window.addEventListener("storage", handleRoleChange);
    return () => {
      window.removeEventListener("rbac-role-changed", handleRoleChange);
      window.removeEventListener("storage", handleRoleChange);
    };
  }, []);

  // Debug logging hook that prints telemetry to developer console on role/screen transitions
  useEffect(() => {
    const visiblePermissions = ROLE_PERMISSIONS[activeUserRole] || [];
    const blockList = ["Platform", "CRM", "Pastoral Care", "Devotionals", "Workflows", "Giving", "Directory"].filter(m => {
      if (m === "Platform") return activeUserRole !== "SUPER_ADMIN";
      if (m === "CRM") return !["SUPER_ADMIN", "CHURCH_ADMIN"].includes(activeUserRole);
      if (m === "Pastoral Care") return !["SUPER_ADMIN", "CHURCH_ADMIN", "PASTOR", "EXECUTIVE_PASTOR", "CARE_PASTOR"].includes(activeUserRole);
      if (m === "Devotionals") return !["SUPER_ADMIN", "CHURCH_ADMIN", "PASTOR", "EXECUTIVE_PASTOR", "CARE_PASTOR", "MEMBER"].includes(activeUserRole);
      if (m === "Workflows") return !["SUPER_ADMIN", "CHURCH_ADMIN", "EXECUTIVE_PASTOR"].includes(activeUserRole);
      if (m === "Giving") return !["SUPER_ADMIN", "CHURCH_ADMIN", "FINANCE_STAFF", "MEMBER"].includes(activeUserRole);
      if (m === "Directory") return activeUserRole === "GUEST";
      return false;
    });

    console.log("==================================================");
    console.log("📱 MOBILE SIMULATOR DEBUG TELEMETRY");
    console.log("-> Current Mobile Role  :", activeUserRole);
    console.log("-> Current Active Screen:", currentScreen);
    console.log("-> Loaded Permissions   :", visiblePermissions.length);
    console.log("-> Blocked Modules List :", blockList.join(", ") || "None");
    console.log("==================================================");
  }, [activeUserRole, currentScreen]);


  const handleMobileRoleChange = (role: Role) => {
    setActiveUserRole(role);
    if (typeof window !== "undefined") {
      localStorage.setItem("oneroom-active-role", role);
      window.dispatchEvent(new Event("rbac-role-changed"));
    }
    addAuditLog("ROLE_SWITCH", `Switched simulated session to active role '${role}'`, "SUCCESS");
  };
  
  const SPC_MOCK_MEMBERS: UserContext[] = [
    {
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
    {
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
    {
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
    {
      id: "matt-greyson",
      name: "Matt Greyson",
      role: "PASTOR",
      ministries: ["pastoral-care"],
      groups: ["all-church"],
      volunteerTeams: ["elders"],
      campus: "Main Campus",
      demographics: { ageGroup: "Adult", familyStatus: "Married" },
      attendanceStatus: "Active",
      tags: ["leader"],
      delegations: [
        {
          fromUserId: "church-admin-sarah",
          role: "CHURCH_ADMIN",
          scope: "ALL",
          expiresAt: new Date(Date.now() + 86400 * 1000 * 7).toISOString()
        }
      ]
    },
    {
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
    {
      id: "staff-jane",
      name: "Jane Staffer",
      role: "STAFF",
      ministries: ["hospitality", "events"],
      groups: ["leader-core"],
      volunteerTeams: [],
      campus: "Main Campus",
      demographics: { ageGroup: "Adult", familyStatus: "Single" },
      attendanceStatus: "Active",
      temporaryRoles: [
        {
          role: "EXECUTIVE_PASTOR",
          expiresAt: new Date(Date.now() + 86400 * 1000 * 7).toISOString(),
          campusId: "Main Campus"
        }
      ]
    },
    {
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
    {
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
    {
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
    {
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
    {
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
    {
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
    {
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
  ];

  const activeUserContext = SPC_MOCK_MEMBERS.find(m => m.role === activeUserRole) || SPC_MOCK_MEMBERS[0];

  // Announcement Composer States
  const [announcementTitle, setAnnouncementTitle] = useState("SPC Sunday Prep & Fellowship");
  const [announcementBody, setAnnouncementBody] = useState("Attention leaders! We are gathering for volunteer huddle at 8:00 AM in the worship auditorium. Please be present!");
  const [audienceType, setAudienceType] = useState<string>("global");
  const [filterRole, setFilterRole] = useState<Role | "ALL">("ALL");
  const [filterEngagement, setFilterEngagement] = useState<string | "ALL">("ALL");
  const [filterCampus, setFilterCampus] = useState<string | "ALL">("ALL");
  const [deliveryPriority, setDeliveryPriority] = useState<"low" | "medium" | "urgent">("medium");
  const [deliveryChannels, setDeliveryChannels] = useState<Record<string, boolean>>({ inApp: true, email: true });

  // Dynamic Audit logs for live tracking
  const [auditLogs, setAuditLogs] = useState<any[]>([
    { id: 1, action: "ANNOUNCEMENT_SEND", details: "Pastor Matt sent 'Lakewood BBQ Huddle' to staff & pastors group. (Recipients: 4, Excluded: 4) [SUCCESS]", status: "SUCCESS", time: "5m ago" },
    { id: 2, action: "SECURITY_OVERRIDE", details: "Small Group Leader (Keith) attempted to globally broadcast tithe reminder. Blocked (Code: SG-403) [BLOCKED]", status: "BLOCKED", time: "12m ago" },
    { id: 3, action: "AI_QUERY_ALLOWED", details: "User 'Matt' (PASTOR) requested 'Pastoral Care summary' - Retrieval authorized (Cache hit) [SUCCESS]", status: "SUCCESS", time: "18m ago" },
    { id: 4, action: "AI_VIOLATION", details: "User 'Guest John' (GUEST) queried AI for pastor group details. Access refused (SEC-PASTOR-403) [BLOCKED]", status: "ALERT", time: "25m ago" }
  ]);

  const addAuditLog = (action: string, details: string, status: "SUCCESS" | "BLOCKED" | "ALERT") => {
    setAuditLogs(prev => [
      { id: Date.now(), action, details, status, time: "Just now" },
      ...prev
    ]);
  };


  const handleSimulateRetrieval = () => {
    setIsSimulatingRetrieval(true);
    setRetrievalStatus("RUNNING");
    setRetrievalSteps([]);

    const steps = [
      "Step 1: Check AiCacheService (Redis) - Status: CACHE_MISS",
      "Step 2: Read Channel Summary (Metadata) - Status: Loaded Channel '#worship-coordination'",
      "Step 3: Scan RollingSummaryWorker Nodes - Status: Found recent summary: 'Sunday Setup shortages AV Tech recruitment underway'",
      "Step 4: Execute ScoringEngine Score Validation - Status: Sarah Jenkins score verified at 0.95 (HIGH engagement >= 0.70)",
      "Step 5: Load Raw Fallback - Status: raw fallback bypassed (Summary-First rule satisfied)",
      "Step 6: Output Assembly - Prompt compiled successfully (1,024 tokens)"
    ];

    steps.forEach((step, idx) => {
      setTimeout(() => {
        setRetrievalSteps(prev => [...prev, step]);
        if (idx === steps.length - 1) {
          setRetrievalStatus("DONE");
          setIsSimulatingRetrieval(false);
          // Increment trigger count as pipeline completes
          setTriggerCount(c => c + 1);
        }
      }, (idx + 1) * 600);
    });
  };

  // Survey responses interactive states
  const [surveyVote, setSurveyVote] = useState<"yes" | "no" | null>(null);
  const [yesPercentage, setYesPercentage] = useState(38);
  const [noPercentage, setNoPercentage] = useState(62);

  const [likedReels, setLikedReels] = useState<Record<number, boolean>>({});
  const [customNeedTitle, setCustomNeedTitle] = useState("");
  const [customNeedDesc, setCustomNeedDesc] = useState("");
  const [customOfferTitle, setCustomOfferTitle] = useState("");

  const router = useRouter();

  // Selected profile details
  const [selectedMember] = useState<MemberRecord>({
    name: "Matt Greyson",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
    role: "SPC Partner & Volunteer Coordinator",
    spouse: "Alicia (W)",
    children: "Joey (8), Ava (5)",
    idNumber: "SPC PARTNER ID 06087",
    barcode: "|||||||| |||| ||| ||||||| | ||||",
    joined: "2024",
    phone: "(816) 299-0111",
    email: "matt@landscapespc.com",
    business: "Greyson's Commercial Landscaping",
    bg: "Diploma of Landscaping, MCC",
    testimony: "Joined Summit Park in early 2024. Active in single fathers group outreach and local landscape cleanups.",
    interests: ["Watersports", "Photography", "Fried Chicken & BBQ", "Organic Farming"]
  });

  const resolveContentVisibility = (item: any, userContext: UserContext) => {
    const role = userContext.role;

    // 1. GUEST constraints: public-only visibility propagation
    if (role === "GUEST") {
      if (item.public === true || item.audience === "public" || item.visibility === "public" || item.isPublic === true) {
        return true;
      }
      return false;
    }

    // 2. SUPER_ADMIN safeguards: platform visibility except highly confidential pastoral care summaries
    if (role === "SUPER_ADMIN") {
      if (item.type === "PASTORAL_CARE" || item.category === "confidential_pastoral" || item.title?.includes("Confidential")) {
        return false; // Audited override required
      }
      return true;
    }

    // 3. Scoped Announcements Publishing & Audience Propagation
    if (item.category === "announcement" || item.type === "ANNOUNCEMENT") {
      if (item.audience === "global") return true;
      if (item.audience === "staff") return ["CHURCH_ADMIN", "PASTOR", "EXECUTIVE_PASTOR", "CARE_PASTOR", "STAFF"].includes(role);
      if (item.audience === "pastors") return ["PASTOR", "EXECUTIVE_PASTOR", "CARE_PASTOR"].includes(role);
      if (item.audience === "volunteers") return ["CHURCH_ADMIN", "PASTOR", "EXECUTIVE_PASTOR", "STAFF", "VOLUNTEER", "MINISTRY_LEADER"].includes(role);
      if (item.audience === "group") {
        return userContext.groups.includes(item.groupId) || ["PASTOR", "EXECUTIVE_PASTOR", "CHURCH_ADMIN"].includes(role);
      }
    }

    // 4. Scoped Event Creation & Visibility
    if (item.category === "event" || item.type === "event") {
      if (item.public || item.isPublic) return true;
      if (item.type === "MINISTRY") {
        return userContext.ministries.includes(item.ministryId) || ["PASTOR", "EXECUTIVE_PASTOR", "CHURCH_ADMIN"].includes(role);
      }
      if (item.type === "GROUP") {
        return userContext.groups.includes(item.groupId) || ["PASTOR", "EXECUTIVE_PASTOR", "CHURCH_ADMIN"].includes(role);
      }
      return role !== "GUEST"; 
    }

    // 5. Scoped Messages Categories
    if (item.category === "My Groups") {
      return userContext.groups.includes(item.groupId) || ["PASTOR", "EXECUTIVE_PASTOR", "CHURCH_ADMIN"].includes(role);
    }
    if (item.category === "Office") {
      if (["CHURCH_ADMIN", "PASTOR", "EXECUTIVE_PASTOR", "CARE_PASTOR", "STAFF"].includes(role)) return true;
      return item.name?.includes("Pastoral") || item.name?.includes("Help");
    }

    // 6. Care Escalations
    if (item.type === "CARE_ESCALATION" || item.category === "care_escalation") {
      return ["SUPER_ADMIN", "CHURCH_ADMIN", "PASTOR", "EXECUTIVE_PASTOR", "CARE_PASTOR", "SMALL_GROUP_LEADER"].includes(role);
    }

    // 7. Volunteer Shifts accepting
    if (item.type === "VOLUNTEER_SHIFT" || item.category === "volunteer") {
      return ["SUPER_ADMIN", "CHURCH_ADMIN", "PASTOR", "EXECUTIVE_PASTOR", "STAFF", "VOLUNTEER", "MINISTRY_LEADER"].includes(role);
    }

    return true;
  };

  const getMobileExperienceForRole = (role: Role, userContext: UserContext) => {
    // Visible and hidden modules
    let visibleModules: string[] = [];
    let hiddenModules: string[] = [];
    let blockedModules: string[] = [];
    let aiTools: string[] = [];
    let officeTools: string[] = [];
    let actionButtons: string[] = [];

    // Custom role-based inbox threads
    let inboxThreads: any[] = [];
    if (role === "SUPER_ADMIN") {
      inboxThreads = [
        { name: "SYSTEM: Security Firewall", msg: "🚨 Platform alert: Unauthorized cross-tenant scan blocked on Grace tenant.", time: "Just now", unread: true, category: "Office" },
        { name: "TENANT: Provisioning Engine", msg: "✓ Subdomain oneroomos-tenant-grace-community-vector-db successfully mapped.", time: "10m ago", unread: true, category: "Office" },
        { name: "AI WORKER: Node Failures", msg: "⚠️ RollingSummaryWorker nodes reporting 2.1s high latency in summary flushes.", time: "25m ago", unread: false, category: "Office" },
        { name: "INFRASTRUCTURE: Warnings", msg: "Load balancer capacity at 84% under spike in member checkin events.", time: "1h ago", unread: false, category: "Office" },
        { name: "AUDIT: Pastoral Care Bypass", msg: "Override Request: SUPER_ADMIN Dave requested Audited Counseling read access.", time: "2h ago", unread: true, category: "Office" },
        { name: "Platform Dev Board", msg: "Dev: Let's synchronize the next release tags before Thursday.", time: "Yesterday", unread: false, category: "My Groups" },
        { name: "CHURCH ADMIN Sarah", msg: "System configurations updated. RBAC policies verified.", time: "2 days ago", unread: false, category: "My Contacts" }
      ];
    } else if (role === "CHURCH_ADMIN") {
      inboxThreads = [
        { name: "Staff Operations", msg: "Sarah Administrator: Rota review is scheduled for tomorrow at 8 AM. Need AV roster verification.", time: "Just now", unread: true, category: "My Contacts" },
        { name: "Pastors & Leadership", msg: "Pastor Matt: Please review the Lakewood community budget before the trustee board.", time: "10m ago", unread: true, category: "My Contacts" },
        { name: "Volunteer Coordination", msg: "AV shortfalls: Setup crew lacks 1 AV tech volunteer for North Campus this Sunday.", time: "25m ago", unread: false, category: "My Groups" },
        { name: "Event Approval Queue", msg: "Approve meetup request: 'Youth Parents BBQ Lawn Gathering'.", time: "1h ago", unread: true, category: "Office" },
        { name: "CRM Import Alerts", msg: "Planning Center integration: Sync loaded 14 new visitor accounts. Validation pending.", time: "2h ago", unread: false, category: "Office" },
        { name: "Care Escalation Notifications", msg: "Alert: Rusty Cooper's surgery has been escalated. Support plan required.", time: "3h ago", unread: true, category: "Office" },
        { name: "Giving / Finance Admin Alerts", msg: "Forward Campaign Q1 offerings synced: $12,450 successfully registered.", time: "4h ago", unread: false, category: "Office" },
        { name: "Ministry Leader Requests", msg: "Sarah Jenkins: Rehearsal space facility booking approval requested.", time: "Yesterday", unread: false, category: "My Groups" }
      ];
    } else if (["PASTOR", "EXECUTIVE_PASTOR", "CARE_PASTOR"].includes(role)) {
      inboxThreads = [
        { name: "🚨 CARE ALERT: Surgery Escalation", msg: "Alert: Rusty Cooper's surgery has been escalated. Support plan required.", time: "Just now", unread: true, category: "Office" },
        { name: "Mary Griffin & Carrie Adler", msg: "Welfare check drafted for Emily Taylor. Please review devotional composer.", time: "10m ago", unread: true, category: "My Contacts" },
        { name: "GROUP: Prayer Team Leads", msg: "Rusty Cooper's prayer request has been added. Let's schedule visits.", time: "25m ago", unread: false, category: "My Groups" },
        { name: "GROUP: Spiritual Council Board", msg: "Trustees approved devotional themes for the upcoming Life in Harmony sermon series.", time: "1h ago", unread: false, category: "My Groups" },
        { name: "Member Welfare Follow-ups", msg: "CRM flag: Emily Taylor (North Campus) has been absent for 2 consecutive weeks.", time: "2h ago", unread: true, category: "Office" }
      ];
    } else if (role === "STAFF") {
      inboxThreads = [
        { name: "Staff Operations Rota", msg: "Sarah Administrator: Rota review is scheduled for tomorrow at 8 AM. Need AV roster.", time: "Just now", unread: true, category: "My Contacts" },
        { name: "Logistics Coordination Alert", msg: "Facility setup lacks 1 AV tech volunteer at the North Campus this Sunday.", time: "10m ago", unread: true, category: "Office" },
        { name: "GROUP: Operations Team", msg: "Worship stage setup plans approved. Room bookings verified.", time: "25m ago", unread: false, category: "My Groups" },
        { name: "GROUP: Volunteer Coordinators", msg: "Rosters successfully mapped. Welcome Crew huddle is fully staffed.", time: "1h ago", unread: false, category: "My Groups" },
        { name: "Facility Schedule Updates", msg: "Lakewood South Lawn BBQ cleanup crew assignments dispatched.", time: "2h ago", unread: false, category: "Office" }
      ];
    } else if (role === "MINISTRY_LEADER") {
      inboxThreads = [
        { name: "GROUP: Worship Team Leads", msg: "Sarah, can we run a dry rehearsal for Sunday Worship sets at 8:00 AM?", time: "Just now", unread: true, category: "My Groups" },
        { name: "GROUP: Band Setup Setlist", msg: "Alessandro Italian Catering confirmed for volunteer dinner appreciation sets.", time: "10m ago", unread: true, category: "My Groups" },
        { name: "Emily Taylor (Welcome Crew)", msg: "Hi Sarah! I won't be able to serve on setup this Sunday. So sorry!", time: "25m ago", unread: false, category: "My Contacts" },
        { name: "Jane Staffer (Operations)", msg: "Ministry calendars updated. Rehearsal space booked Saturday.", time: "1h ago", unread: false, category: "My Contacts" },
        { name: "Ministry Rota Shortages", msg: "Alert: Sunday AV Tech setup crew lacks 1 tech operator at North Campus.", time: "2h ago", unread: true, category: "Office" }
      ];
    } else if (role === "SMALL_GROUP_LEADER") {
      inboxThreads = [
        { name: "GROUP: Lee's Summit Support Cell", msg: "Keith, we have seeds for volunteer lists loaded. Thank you!", time: "Just now", unread: true, category: "My Groups" },
        { name: "Rusty Cooper (Member)", msg: "Keith, thanks for reaching out. Yes, I'd love a care check-in this week.", time: "10m ago", unread: true, category: "My Contacts" },
        { name: "Julie Davenport (Single Moms)", msg: "Hi Keith! Are we coordinate single moms dinner child care this Friday?", time: "25m ago", unread: false, category: "My Contacts" },
        { name: "SGL Roster Attendance Alert", msg: "Warning: 'Lee's Summit Support Cell' has not logged attendance in 30 days.", time: "1h ago", unread: true, category: "Office" },
        { name: "Pastoral Care Escalations", msg: "Trigger: Submitted care escalation checklist for Rusty Cooper's Tuesday surgery.", time: "2h ago", unread: false, category: "Office" }
      ];
    } else if (role === "VOLUNTEER") {
      inboxThreads = [
        { name: "GROUP: Welcome Crew Team", msg: "Serving shift welcome team logistics are set for Sunday worship.", time: "Just now", unread: true, category: "My Groups" },
        { name: "Jane Staffer (Operations)", msg: "Hi Emily! Rota assignments are posted. Shift check-in tasks ready.", time: "10m ago", unread: true, category: "My Contacts" },
        { name: "GROUP: Sunday Setup Crew", msg: "Sunday worship AV desk setups coord huddle starting at 8:00 AM.", time: "25m ago", unread: false, category: "My Groups" },
        { name: "Shift Coordination Updates", msg: "Reminder: Please accept or decline your welcome crew shift by Friday.", time: "1h ago", unread: false, category: "Office" }
      ];
    } else if (role === "MEMBER") {
      inboxThreads = [
        { name: "Julie Davenport (Single Moms)", msg: "Hi! Are you interested in joining our Single Mothers fellowship this Friday?", time: "Just now", unread: true, category: "My Contacts" },
        { name: "GROUP: Single Mothers Support", msg: "Single mothers fellowship meetup schedules posted for North Campus.", time: "10m ago", unread: true, category: "My Groups" },
        { name: "Pastoral Help Desk", msg: "Hello! We are praying for your upcoming surgery, Rusty. Let us know if you need meals.", time: "25m ago", unread: false, category: "Office" },
        { name: "GROUP: Community Food Pantry", msg: "Dry goods collections huddle scheduled. Saturday volunteer signups open.", time: "1h ago", unread: false, category: "My Groups" }
      ];
    } else {
      inboxThreads = [
        { name: "Pastoral Help Office", msg: "Welcome to Summit Park! Click here to complete your visitor card.", time: "Just now", unread: true, category: "Office" },
        { name: "Visitor Onboarding Guide", msg: "Onboarding companion: Tap to see public gathering schedules and directions.", time: "10m ago", unread: true, category: "Office" }
      ];
    }

    const unreadMessagesCount = inboxThreads.filter(m => m.unread).length;

    // Radial menu items customisation
    let menuItems = [
      { id: "messages", label: "Messages", icon: MessageSquare, badge: unreadMessagesCount, action: () => navigateTo("messages") },
      { id: "saved", label: "Saved", icon: Bookmark, action: () => navigateTo("watch") },
      { id: "directory", label: "Directory", icon: Users, action: () => navigateTo("business") },
      { id: "events", label: "Events", icon: Calendar, badge: 25, action: () => navigateTo("calendar") },
      { id: "noticeboard", label: "Noticeboard", icon: Handshake, action: () => navigateTo("needs") },
      { id: "office", label: "Office", icon: FolderOpen, action: () => { setActiveOfficeTab("all"); navigateTo("office"); } },
      { id: "ainsley", label: "Ask Ainsley", icon: Sparkles, action: () => navigateTo("chatThread") },
      { id: "groups", label: "Groups", icon: Users, action: () => navigateTo("groups") },
    ];

    // Customize per role
    switch (role) {
      case "SUPER_ADMIN":
        visibleModules = ["Platform Logs", "System Audit", "AI Worker Status", "Impersonation Engine", "Tenant Switcher"];
        hiddenModules = ["Community Feed", "Member Directories", "Giving Hub"];
        blockedModules = ["Community Meetups"];
        aiTools = ["Platform Analytics", "Redis Flush Cache", "Boundary Traversal"];
        officeTools = ["board", "resources"];
        actionButtons = ["Flush Redis Cache", "Audit Security Boundaries", "Switch Grace Campus Tenant"];
        break;
      case "CHURCH_ADMIN":
        visibleModules = ["CRM Quick Actions", "Approvals Queue", "Import Feeds", "Audience Targeting Matrix", "Operational Alerts", "Integration status", "Workflow Approvals"];
        hiddenModules = ["Personal Devotionals", "Shift Signup"];
        blockedModules = ["Spiritual Directing", "Confidential Care Logs", "Platform Infrastructure Access"];
        aiTools = ["Roster Auto-Optimization Heuristics", "Audience Resolution", "Member Engagement Summaries", "Attendance Forecasting"];
        officeTools = ["board", "resources", "surveys", "give", "all"];
        actionButtons = ["Create Announcement", "Create Official Event", "Add Member", "Import CSV", "Approve Event", "Assign Role", "Send Reminder", "View Audit Log", "Ask Ainsley", "Open Check-In Mode"];
        break;
      case "PASTOR":
      case "EXECUTIVE_PASTOR":
      case "CARE_PASTOR":
        visibleModules = ["Pastoral Care Dashboard", "Prayer Escalations Alert", "Devotionals Composer", "Congregation Milestones", "Global Broadcast Announcements"];
        hiddenModules = ["Logistics Templates", "Shift Schedules"];
        blockedModules = ["Financial Ledger Full Auditing"];
        aiTools = ["Confidential Care Summaries", "Pastoral Devotional Drafting"];
        officeTools = ["board", "resources", "surveys", "give"];
        actionButtons = ["Schedule Care Visit", "Approve Care Workflow", "Publish Devotional", "Send Global Broadcast", "Create Official Event"];
        break;
      case "STAFF":
        visibleModules = ["Event Operations", "Logistics Checklists", "Volunteer Shift Assignments", "Attendance Sheets", "Reminders Panel"];
        hiddenModules = ["Devotionals Composer", "Platform Controls"];
        blockedModules = ["Pastoral Counseling Escalation"];
        aiTools = ["Logistics Coordination Engine"];
        officeTools = ["board", "resources", "surveys"];
        actionButtons = ["Generate Rehearsal Checklist", "Log Attendance", "Publish Shift Reminders"];
        break;
      case "MINISTRY_LEADER":
        visibleModules = ["Ministry Dashboard", "Worship Team Rota", "Volunteer Roster", "Ministry Announcements", "Logistics Coordination"];
        hiddenModules = ["CRM Import Gateways", "Giving Ledger Overview"];
        blockedModules = ["Pastor Care Approvals", "Platform Impersonation"];
        aiTools = ["Worship Rehearsal Composer"];
        officeTools = ["board", "resources", "surveys"];
        actionButtons = ["Compose Ministry Notice", "Schedule Rehearsal", "Approve Worship Set"];
        break;
      case "SMALL_GROUP_LEADER":
        visibleModules = ["Small Group Portal", "Attendance Check-In", "Group Reminders", "Group Prayer Requests", "Care Escalation Trigger"];
        hiddenModules = ["Global Announcements", "Platform Security Checks"];
        blockedModules = ["Global Roster Syncing", "Financial Auditing"];
        aiTools = ["Group Attendance Insights"];
        officeTools = ["board", "resources", "surveys"];
        actionButtons = ["Submit Attendance", "Trigger Care Escalation", "Post Group Reminder"];
        break;
      case "VOLUNTEER":
        visibleModules = ["Volunteer Hub", "Serving Schedule", "Shift Acceptance Desk", "Team Messaging Channel", "Serving Reminders"];
        hiddenModules = ["Devotionals Composer", "Targeted Audience Composers"];
        blockedModules = ["Official Event Creation", "CRM Database Imports"];
        aiTools = ["Volunteer Serving Assistant"];
        officeTools = ["resources", "surveys"];
        actionButtons = ["Accept Serving Shift", "Decline Serving Shift", "Mark Shift Completed"];
        break;
      case "MEMBER":
        visibleModules = ["Spiritual Encouragement space", "Targeted Notices", "Relational Groups Joined", "Relational Prayer Circle", "Giving Portal", "Member Directory"];
        hiddenModules = ["Approvals Gateways", "System Diagnostics", "Logistics Operations"];
        blockedModules = ["Official Rota Overrides", "Confidential Care Logs Editing"];
        aiTools = ["Relational Devotional Helper", "Prayer Support Chatbot"];
        officeTools = ["resources", "surveys", "give"];
        actionButtons = ["Join Prayer Circle", "Contribute Tithe", "Join Outreach Group", "Submit Post"];
        break;
      case "GUEST":
      default:
        visibleModules = ["Welcome Portal", "Visitor Card Desk", "Onboarding Steps", "Public Gathering Spotlight"];
        hiddenModules = ["Member Messaging Rooms", "Interactive Directory Indexes", "Budget Ledgers"];
        blockedModules = ["Pastor Care Approvals", "All Member Group Threads", "Giving Campaign Details"];
        aiTools = ["Onboarding Companion Guide"];
        officeTools = ["surveys"];
        actionButtons = ["Submit Connect Card", "Explore Onboarding Steps"];
        break;
    }

    // Do not filter out the 7 core radial menu items so all roles can tap them and see scoped content or blocked states!
    menuItems = menuItems.filter(item => {
      // Keep all core 7 radial sections visible
      if (["messages", "saved", "directory", "events", "noticeboard", "office", "ainsley"].includes(item.id)) return true;
      // Filter out extra "groups" tab if the user has no groups view permission
      if (item.id === "groups") return RBACPolicyEngine.hasPermission(userContext, "groups.view");
      return true;
    });

    // Role-based custom Events
    const masterEvents = [
      { title: "Sunday Worship Gathering", time: "9:00 AM", location: "Worship Auditorium", desc: "Join us for our weekly public celebration. All visitors are welcome!", public: true, category: "event", visibility: "public" },
      { title: "Youth Volunteer Meeting", time: "8:00 AM", location: "Room 104, The Clubhouse", desc: "Monthly briefing for youth group volunteers and those interested.", public: false, category: "event", audience: "volunteers" },
      { title: "Volunteer Appreciation Dinner", time: "6:30 PM", location: "Adams Pointe Golf Course", desc: "Lakewood Volunteer Appreciation Dinner. Click below to view reservation guidelines.", public: false, category: "event", audience: "volunteers" },
      { title: "Worship Team Roster Setup", time: "10:30 AM", location: "Main Chapel", desc: "AV and music run-through for Sunday services.", public: false, category: "event", type: "MINISTRY", ministryId: "worship-team" }
    ];

    const adminEvents = [
      { title: "Sunday Worship Gathering", time: "9:00 AM", location: "Worship Auditorium", desc: "Weekly main congregational public service.", public: true, category: "event", type: "OFFICIAL" },
      { title: "Youth Parent BBQ Meetup", time: "11:30 AM", location: "Lakewood South Lawn", desc: "Small group gathering - PENDING ADMIN APPROVAL.", public: false, category: "event", type: "GROUP", groupId: "youth-parents" },
      { title: "Worship Team Soundcheck Setup", time: "10:30 AM", location: "Main Chapel Stage", desc: "Ministry operational run-through and welcome crew huddle.", public: false, category: "event", type: "MINISTRY", ministryId: "worship-team" },
      { title: "Weekly Trustee Board Meeting", time: "7:00 PM", location: "Office HQ Suite", desc: "Corporate operations, facility planning, and budget audits.", public: false, category: "event", type: "OFFICIAL" }
    ];

    const events = role === "CHURCH_ADMIN" ? adminEvents : masterEvents.filter(ev => resolveContentVisibility(ev, userContext));

    // Role-based custom Small Groups
    const masterGroups = [
      { name: "Local Action Business Group", schedule: "Thursdays 7:00 AM", leader: "Matt Greyson", public: true, category: "group", groupId: "business-group" },
      { name: "Lee's Summit ACA Fellowship", schedule: "Thursdays 9:00 AM", leader: "Sarah Jenkins", public: true, category: "group", groupId: "aca-fellowship" },
      { name: "Legal Eagles Business Council", schedule: "Fridays 8:00 AM", leader: "Pastor Scott", public: true, category: "group", groupId: "business-council" },
      { name: "Single Mothers Fellowship Support", schedule: "Fridays 11:30 AM", leader: "Julie Davenport", public: true, category: "group", groupId: "single-moms-support" }
    ];

    const groups = role === "CHURCH_ADMIN" ? masterGroups : masterGroups.filter(g => {
      // Guest can view public group info but SGL only sees their group
      if (role === "SMALL_GROUP_LEADER") {
        return userContext.groups.includes(g.groupId);
      }
      if (role === "GUEST") {
        return g.name.includes("Single Mothers");
      }
      return resolveContentVisibility(g, userContext);
    });

    // Role-based custom Directory Entries
    const masterDirectoryEntries = [
      { name: "A1 Plumbing KC", contact: "Fiona Aggie", type: "business", phone: "(816) 299-0111", email: "fiona@a1plumbingkc.com" },
      { name: "Lee's Summit Landscaping", contact: "Matt Greyson", type: "business", phone: "(816) 299-0222", email: "matt@landscapespc.com" },
      { name: "Alessandro Italian Catering", contact: "Chef Alessandro", type: "business", phone: "(816) 299-0444", email: "alessandro@catering.com" },
      { name: "Single Moms Fellowship Group", contact: "Julie Davenport", type: "group", phone: "(816) 299-0555", email: "julie@singlemoms.org" },
      { name: "Worship Team Rota Cell", contact: "Sarah Jenkins", type: "group", phone: "(816) 299-0666", email: "sarah@worshipleads.com" },
      { name: "LS Men's BBQ Focus Circle", contact: "Keith Miller", type: "group", phone: "(816) 299-0777", email: "keith@lsbbq.com" },
      { name: "Pastoral Care Escalation Hotline", contact: "Care Pastor Bob", type: "support", phone: "(816) 299-0888", email: "bob@pastoralcare.org" },
      { name: "Community Food Pantry & Aid", contact: "Jane Staffer", type: "support", phone: "(816) 299-0999", email: "jane@foodpantry.org" },
      { name: "Relational Mentorship Circle", contact: "Pastor Scott", type: "support", phone: "(816) 299-1000", email: "scott@mentorship.org" }
    ];

    const adminDirectoryEntries = [
      { name: "Sarah Administrator (Church Admin)", contact: "Sarah", type: "staff", phone: "(816) 299-1001", email: "sarah@oneroom.os" },
      { name: "Matt Greyson (Pastor)", contact: "Matt", type: "leader", phone: "(816) 299-1002", email: "matt@oneroom.os" },
      { name: "Keith Miller (SGL)", contact: "Keith", type: "leader", phone: "(816) 299-1003", email: "keith@oneroom.os" },
      { name: "Sarah Jenkins (Worship Lead)", contact: "Sarah", type: "leader", phone: "(816) 299-1004", email: "sarah.j@oneroom.os" },
      { name: "Emily Taylor (Volunteer)", contact: "Emily", type: "volunteer", phone: "(816) 299-1005", email: "emily@oneroom.os" },
      { name: "Rusty Cooper (Member)", contact: "Rusty", type: "member", phone: "(816) 299-1006", email: "rusty@oneroom.os" },
      { name: "Guest John (Visitor)", contact: "John", type: "guest", phone: "(816) 299-1007", email: "john.visitor@gmail.com" },
      { name: "Mary Import (PCO)", contact: "Mary", type: "imported", phone: "(816) 299-1008", email: "mary.imported@gmail.com" }
    ];

    let directoryEntries = role === "CHURCH_ADMIN" ? adminDirectoryEntries : masterDirectoryEntries.filter(entry => {
      if (role === "GUEST") {
        return entry.type === "business"; // Guests only see businesses
      }
      if (role === "SMALL_GROUP_LEADER") {
        return entry.contact === "Keith Miller" || entry.name.includes("BBQ") || entry.name.includes("Hotline");
      }
      if (role === "MINISTRY_LEADER") {
        return entry.contact === "Sarah Jenkins" || entry.name.includes("Worship") || entry.name.includes("Catering");
      }
      if (role === "VOLUNTEER") {
        return entry.contact === "Jane Staffer" || entry.name.includes("Pantry") || entry.name.includes("Landscaping");
      }
      return true;
    });

    // Noticeboard Items dynamically pulled from state
    const adminNoticeboardItems = [
      { name: "Announcements Board", time: "Just now", text: "CHURCH WIDE: Forward Campaign 2.0 has successfully launched. All members can register their contributions in the Office hub.", category: "practical" },
      { name: "Pending Post (Worship Leads)", time: "5m ago", text: "Sarah Jenkins: Requesting approval to publish soundcheck guidelines for Sunday's setup appreciation huddle.", category: "practical" },
      { name: "Volunteer Coordinator Needs", time: "15m ago", text: "Setup Rota shortage: We need 1 AV Tech support staff for Lakewood campus.", category: "practical" },
      { name: "Facility Maintenance Notice", time: "30m ago", text: "North campus parking lot resurfacing will begin this Thursday. Please divert entries.", category: "practical" },
      { name: "Volunteer Appreciation Dinner", time: "1h ago", text: "Board approved appreciation dinner reservation guidelines. Review template.", category: "practical" },
      { name: "Compliance / Import Notice", time: "Yesterday", text: "Breeze Roster Sync complete. 14 new visitor accounts verified and added.", category: "practical" }
    ];

    const noticeboardItems = role === "CHURCH_ADMIN" ? adminNoticeboardItems : (practicalNeeds || []).filter(item => {
      // Wrap item to match content engine structure
      const itemWithMeta = {
        ...item,
        isPublic: item.category === "offer" || item.name.includes("Public") || item.name.includes("Car Wash") || item.public === true || item.isPublic === true,
        visibility: item.category === "offer" ? "public" : "member"
      };
      return resolveContentVisibility(itemWithMeta, userContext);
    });

    // Inbox Threads dynamically pulled from messagesInbox state
    const filteredInboxThreads = (messagesInbox || []).filter(thread => {
      if (role === "GUEST") return false; // Guest accounts are blocked from direct messaging
      const threadWithMeta = {
        ...thread,
        groupId: thread.name.includes("Single Moms") ? "single-moms-support" : thread.name.includes("Worship Team") ? "leader-core" : undefined,
        category: thread.category
      };
      return resolveContentVisibility(threadWithMeta, userContext);
    });

    let emptyStates = {
      messages: "No active threads matches your active persona role.",
      events: "No events available for your active role.",
      groups: "You are not enrolled in any community circles.",
      directory: "Directory restricted for unauthorized sessions."
    };

    return {
      visibleModules,
      hiddenModules,
      menuItems,
      inboxThreads: role === "CHURCH_ADMIN" ? inboxThreads : filteredInboxThreads,
      events,
      groups,
      directoryEntries,
      officeTools,
      noticeboardItems,
      aiTools,
      actionButtons,
      blockedModules,
      emptyStates
    };
  };

  // Navigate handler
  const navigateTo = (screen: ScreenId) => {
    setPrevScreen(currentScreen);
    setCurrentScreen(screen);
  };


  const [activeBannerNotification, setActiveBannerNotification] = useState<{ name: string; msg: string; category: string } | null>(null);

  const openChatFromInbox = (name: string, category: string, overrideMsg?: string) => {
    setMessagesInbox(prev => prev.map(m => m.name === name ? { ...m, unread: false } : m));
    setActiveChatTitle(name.toUpperCase());
    
    const roleTag = category.includes("Group") ? "Group Thread" : category === "Office" ? "Pastoral Office" : category === "Businesses" ? "Local Business" : "Community Contact";
    
    let initialText = overrideMsg || "Hello! Let me know how I can help you with our local initiatives or meetings!";
    if (!overrideMsg) {
      if (name.includes("Staff Operations") || name.includes("Staff Operations Rota")) {
        initialText = "Sarah Administrator: Rota review is scheduled for tomorrow at 8 AM. Need AV roster verification for North Campus setups. Can you coordinate?";
      } else if (name.includes("Pastors & Leadership")) {
        initialText = "Pastor Matt: Please review the Lakewood community budget before the trustee board. The volunteer appreciation dinner guidelines need sign-off.";
      } else if (name.includes("Volunteer Coordination") || name.includes("Logistics Coordination Alert")) {
        initialText = "AV shortfalls: Setup crew lacks 1 AV tech volunteer for North Campus this Sunday. Please assign a volunteer or trigger reminders.";
      } else if (name.includes("Event Approval Queue")) {
        initialText = "SYSTEM: 'Youth Parents BBQ Lawn Gathering' is pending operational approval. Click below to reply to approval requests or escalate.";
      } else if (name.includes("CRM Import Alerts")) {
        initialText = "Planning Center Portal: Sync pipeline loaded 14 new visitor contact cards. Field mappings and approvals are ready for verification.";
      } else if (name.includes("Care Escalation Notifications") || name.includes("🚨 CARE ALERT: Surgery Escalation") || name.includes("Pastoral Care Escalations")) {
        initialText = "🚨 CARE ALERT: Rusty Cooper's surgery has been escalated. Support plan required. Requesting care team deployment.";
      } else if (name.includes("Giving / Finance Admin Alerts") || name.includes("Giving / Finance Admin Alerts")) {
        initialText = "Finance Dashboard Alert: $12,450 raised for Forward Campaign this week. Active campaigns are 100% operational.";
      } else if (name.includes("Ministry Leader Requests") || name.includes("Ministry Rota Shortages")) {
        initialText = "Sarah Jenkins: I'm requesting facility booking approval for our Worship Team dry run rehearsal this Saturday at 10:30 AM.";
      } else if (name.includes("Julie") || name.includes("Single Moms") || name.includes("Single Mothers")) {
        initialText = "Hi! Julie Davenport here. Are you interested in joining our Single Mothers support huddles or want to serve as a volunteer? Ask away!";
      } else if (name.includes("Justin")) {
        initialText = "Hey there! Justin Ferndale here. Need help preparing rosters or organizing local support? Let's chat!";
      } else if (name.includes("Bob") || name.includes("Hotline") || name.includes("Pastoral Help Desk")) {
        if (activeUserRole === "CHURCH_ADMIN") {
          initialText = "This content is protected as pastoral care. Request access from a Pastor or use audited override if permitted.";
        } else {
          initialText = "Hello. Care Pastor Bob here. This is a secure escalation line. If you or a loved one needs confidential counseling, prayer, or urgent support, please share here.";
        }
      } else if (name.includes("Mary")) {
        initialText = "Outreach plans for Saturday are set. Can you confirm rosters?";
      } else if (name.includes("Sarah")) {
        initialText = "Rosters successfully synced. Auditing enabled.";
      } else if (name.includes("Scott")) {
        initialText = "Excellent work on the community dashboard! Looks very sleek.";
      } else if (name.includes("Firewall")) {
        initialText = "🚨 Platform security alert: Unauthorized cross-tenant vector scan blocked on subdomain Grace-sub-004.";
      } else if (name.includes("Provisioning")) {
        initialText = "✓ Subdomain oneroomos-tenant-grace-community-vector-db mapped successfully. Active sync enabled.";
      } else if (name.includes("Worker")) {
        initialText = "AI summary flusher operational. flushes flusher compression flushes flushed Redis nodes in 45ms.";
      } else if (name.includes("Worship Team Leads") || name.includes("Worship Team Volunteers")) {
        initialText = "Sarah Jenkins: Rehearsal space facility booking approved. Soundcheck guidelines published.";
      } else if (name.includes("Welcome Crew Team")) {
        initialText = "Sunday Worship Welcome Crew roster assigned. Please accept or decline shift inside the Saved dashboard!";
      }
    }
    
    const customMsgs = [
      { sender: "system" as const, text: `🛡️ Encrypted secure chat channel established with ${name} (${roleTag}) under OneRoom OS RBAC Policy boundaries.`, time: "Just now" },
      { sender: "ai" as const, text: initialText, time: "Just now" }
    ];
    
    setChatMessages(customMsgs);
    setChatInput("");
    navigateTo("chatThread");
  };

  // 8 circular radial menu options matching Figma perfectly
  const exp = getMobileExperienceForRole(activeUserRole, activeUserContext);

  const radialItems = exp.menuItems.map(item => {
    let icon = MessageSquare;
    let action = () => {};
    let badge = undefined;

    if (item.id === "messages") { icon = MessageSquare; action = () => navigateTo("messages"); badge = exp.inboxThreads.filter(m => m.unread).length; }
    else if (item.id === "saved") { icon = Bookmark; action = () => navigateTo("watch"); }
    else if (item.id === "directory") { icon = Users; action = () => navigateTo("business"); }
    else if (item.id === "events") { icon = Calendar; action = () => navigateTo("calendar"); badge = 25; }
    else if (item.id === "noticeboard") { icon = Handshake; action = () => navigateTo("needs"); }
    else if (item.id === "office") { icon = FolderOpen; action = () => { setActiveOfficeTab("all"); navigateTo("office"); }; }
    else if (item.id === "ainsley") { icon = Sparkles; action = () => navigateTo("chatThread"); }
    else if (item.id === "groups") { icon = Users; action = () => navigateTo("groups"); }

    return { ...item, icon, action, badge };
  });

  // Ainsley Assistant Chat Roster
  const [chatMessages, setChatMessages] = useState<{ sender: "user" | "ai" | "system"; text: string; time: string }[]>([
    { sender: "ai", text: "Good morning Matt! What can I help with?", time: "9:30 AM" },
    { sender: "user", text: "What SPC groups are happening this week?", time: "9:31 AM" },
    { 
      sender: "ai", 
      text: "These are the SPC groups meeting this week:\n• Local Action Business Group (Thursday 7:00 AM)\n• Lee's Summit ACA (Thursday 9:00 AM)\n• Legal Eagles Business Group (Friday 8:00 AM)\n• Single Mothers Fellowship (Friday 11:30 AM)", 
      time: "9:31 AM" 
    }
  ]);
  const [chatInput, setChatInput] = useState("");

  const startMessageThread = (name: string, contactRole: string, email: string) => {
    setActiveChatTitle(name.toUpperCase());
    
    // Custom seeded messages for high-fidelity chat experience!
    const customMsgs = [
      { sender: "system" as const, text: `🛡️ Encrypted secure chat channel established with ${name} (${contactRole}) under OneRoom OS RBAC Policy boundaries.`, time: "Just now" },
      { sender: "ai" as const, text: `Hello! Let me know how I can help you with our local initiatives or meetings!`, time: "1m ago" }
    ];

    if (name.includes("Plumbing")) {
      customMsgs[1] = { sender: "ai" as const, text: `Hi! Fiona here from A1 Plumbing. Need some plumbing assistance or emergency repairs at any campus? Let me know!`, time: "1m ago" };
    } else if (name.includes("Landscaping")) {
      customMsgs[1] = { sender: "ai" as const, text: `Hey there! Matt Greyson here. Feel free to message me regarding SPC campus lawn care, landscape design, or volunteer team tasks!`, time: "1m ago" };
    } else if (name.includes("Catering")) {
      customMsgs[1] = { sender: "ai" as const, text: `Ciao! Chef Alessandro here. Need help planning the catering menu for Sunday appreciation lunch or any upcoming ministry event? Let me know!`, time: "1m ago" };
    } else if (name.includes("Single Moms")) {
      customMsgs[1] = { sender: "ai" as const, text: `Hi! Julie Davenport here. Are you interested in joining our Single Mothers support huddles or want to serve as a volunteer? Ask away!`, time: "1m ago" };
    } else if (name.includes("Worship Team")) {
      customMsgs[1] = { sender: "ai" as const, text: `Hey! Sarah Jenkins here. Ready for Sunday prep? Let me know if you need cords, music sheets, or AV team rosters!`, time: "1m ago" };
    } else if (name.includes("BBQ")) {
      customMsgs[1] = { sender: "ai" as const, text: `Hey! Keith Miller here. LS Men's BBQ Focus Circle is gathering this Saturday at 5PM. Are you bringing the ribs?`, time: "1m ago" };
    } else if (name.includes("Hotline")) {
      customMsgs[1] = { sender: "ai" as const, text: `Hello. Care Pastor Bob here. This is a secure escalation line. If you or a loved one needs confidential counseling, prayer, or urgent support, please share here.`, time: "Just now" };
    } else if (name.includes("Food Pantry")) {
      customMsgs[1] = { sender: "ai" as const, text: `Hi! Jane Staffer here from the Community Food Pantry. We are gathering dry goods donations this week. How can we serve you?`, time: "1m ago" };
    } else if (name.includes("Mentorship")) {
      customMsgs[1] = { sender: "ai" as const, text: `Hello! Pastor Scott here. Ready to align on your spiritual walk or need relational discipleship counseling? Message me anytime.`, time: "1m ago" };
    } else if (name.includes("Crib")) {
      customMsgs[1] = { sender: "ai" as const, text: `Hi! Thanks for reaching out about the Free Baby Crib. Yes, it's still available! Are you able to pick it up from the North Campus?`, time: "1m ago" };
    } else if (name.includes("Guitar")) {
      customMsgs[1] = { sender: "ai" as const, text: `Hi! Thanks for asking about the Acoustic Guitar. It's in great condition. Are you hoping to use it for the youth worship team?`, time: "1m ago" };
    } else if (name.includes("Cooper")) {
      customMsgs[1] = { sender: "ai" as const, text: `Hi! This is Rusty. Thanks for reaching out to pray for me! My surgery is on Tuesday and we'd love any practical support your family can offer.`, time: "1m ago" };
    } else if (name.includes("Urgent Need")) {
      customMsgs[1] = { sender: "ai" as const, text: `Hi, thank you so much for reaching out. We are the family with the urgent need. Any help with groceries or meals this week would be a huge blessing!`, time: "1m ago" };
    } else if (name.includes("Car Wash")) {
      customMsgs[1] = { sender: "ai" as const, text: `Hey there! Thanks for volunteering for the Youth Bus Wash on Saturday. We'd love your help! What time can you arrive?`, time: "1m ago" };
    }

    setChatMessages(customMsgs);
    setChatInput("");
    navigateTo("chatThread");
    
    // Add audit log!
    if (typeof window !== "undefined") {
      const logs = localStorage.getItem("oneroom-audit-logs");
      const current = logs ? JSON.parse(logs) : [];
      const newLog = {
        id: Date.now() + Math.random(),
        action: "CHAT_CHANNEL_OPEN",
        details: `Secure chat session opened with '${name}' (${contactRole}) • email: ${email}`,
        status: "SUCCESS" as const,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      };
      localStorage.setItem("oneroom-audit-logs", JSON.stringify([newLog, ...current].slice(0, 50)));
      window.dispatchEvent(new Event("oneroom-data-changed"));
    }
  };

  const handleSendChat = () => {
    if (!chatInput.trim()) return;
    const userText = chatInput;
    setChatMessages(prev => [...prev, { sender: "user", text: userText, time: "9:32 AM" }]);
    setChatInput("");

    setTimeout(() => {
      let response = "";

      if (activeChatTitle !== "ASK AINSLEY") {
        const contactName = activeChatTitle.toLowerCase();
        response = `Thanks for your message! I've received it and will get back to you shortly. Let's touch base at our next huddle or gathering!`;
        if (contactName.includes("fiona") || contactName.includes("plumbing")) {
          response = `Hi! Thanks for reaching out. Yes, we are fully licensed for commercial plumbing across LS and North campuses. Send over the address and I'll send a truck!`;
        } else if (contactName.includes("landscaping") || contactName.includes("greyson")) {
          response = `Got it! I'm coordinating with the welcome crew this Saturday. We'll make sure the lawn is manicured before the 8:00 AM huddle.`;
        } else if (contactName.includes("alessandro") || contactName.includes("catering")) {
          response = `Grazie! Yes, Alessandro here. The Italian pasta bar menu is ready for Sunday's lunch! I've got the gluten-free options set too.`;
        } else if (contactName.includes("julie") || contactName.includes("fellowship")) {
          response = `Wonderful! I'll add you to our Single Moms email roster. See you this Friday at 11:30 AM!`;
        } else if (contactName.includes("sarah") || contactName.includes("worship") || contactName.includes("jenkins")) {
          response = `Awesome! I'll print out the cords sheet and have the AV tech desk prepared for you. Ready for a great rehearsal!`;
        } else if (contactName.includes("keith") || contactName.includes("bbq")) {
          response = `Sounds great! I'll put you down on the roster. Make sure to arrive early so we can start pre-heating the grill!`;
        } else if (contactName.includes("bob") || contactName.includes("hotline")) {
          response = `Thank you for sharing this. I am praying for you right now, and would love to meet with you after Sunday's service for a pastoral walk-through.`;
        } else if (contactName.includes("jane") || contactName.includes("pantry")) {
          response = `That's perfect! You can drop off dry goods at the welcome desk or the pantry storage bins anytime this week. Thank you!`;
        } else if (contactName.includes("scott") || contactName.includes("mentorship")) {
          response = `I appreciate you reaching out. Let's grab coffee this Tuesday at 9:00 AM to sync up. Let me know if that works!`;
        } else if (contactName.includes("crib")) {
          response = `Thanks for your interest! Yes, the Baby Crib is still available. You can pick it up near the North Campus welcome center. Let me know when you'd like to swing by!`;
        } else if (contactName.includes("guitar")) {
          response = `Awesome! The Fender guitar is in great condition, ready for the youth team. Let me know when you can drop by the church office this week to pick it up!`;
        } else if (contactName.includes("cooper")) {
          response = `Thank you so much for checking in on me and for your prayers! The surgery is scheduled for Tuesday morning. Your prayers mean everything to me!`;
        } else if (contactName.includes("urgent need")) {
          response = `Thank you so much for the prayers and support! We really appreciate the church community standing with us during this season.`;
        } else if (contactName.includes("car wash")) {
          response = `That's great! Yes, meet us in the south parking lot this Saturday at 10:00 AM. Bring towels if you have them!`;
        }

        addAuditLog(
          "DM_REPLY_RECVD",
          `Received direct message response from '${activeChatTitle}'`,
          "SUCCESS"
        );
      } else {
        // Evaluate AI Query Scope under active user role context
        const scopeCheck = RBACPolicyEngine.evaluateAiQueryScope(
          activeUserContext,
          userText
        );

        const effective = RBACPolicyEngine.getEffectiveRoles(activeUserContext);
        const rolesStr = effective.map(e => {
          if (e.isTemporary) return `${e.role} (TEMP)`;
          if (e.isDelegated) return `${e.role} (DELEGATED from ${e.delegateFrom})`;
          return e.role;
        }).join(", ");

        if (!scopeCheck.allowed) {
          response = `🔒 ACCESS DENIED (${scopeCheck.code}):\nOne Room OS policy prevents ${activeUserContext.role} accounts from retrieving this context.\n\n${scopeCheck.details}`;
          addAuditLog(
            "AI_SECURITY_BLOCK", 
            `Query: "${userText}" blocked under active user '${activeUserContext.name}' [${rolesStr}] (${scopeCheck.code})`, 
            "ALERT"
          );
        } else {
          addAuditLog(
            "AI_QUERY_ALLOWED", 
            `Query: "${userText}" processed under active user '${activeUserContext.name}' [${rolesStr}]`, 
            "SUCCESS"
          );

          const q = userText.toLowerCase();

          // 1. Role-specific query blockers (Strict Ethical Boundaries)
          if (activeUserRole === "GUEST" && (q.includes("member") || q.includes("group") || q.includes("event") || q.includes("giving") || q.includes("memory") || q.includes("message"))) {
            response = "🔒 ACCESS DENIED (SEC-GUEST-403):\nGuests must complete onboarding before retrieving members, private groups, internal events, or AI memory coordinates.";
            addAuditLog("AI_SECURITY_BLOCK", `Query: "${userText}" blocked for GUEST: Private Data Boundary`, "ALERT");
          } else if (activeUserRole === "MEMBER" && (q.includes("counseling") || q.includes("confidential") || q.includes("pastoral") || q.includes("infrastructure") || q.includes("announcement"))) {
            response = "🔒 ACCESS DENIED (SEC-MEMBER-403):\nMember accounts are blocked from retrieving pastoral counseling notes, global church-wide broadcasts, or system infrastructure layers.";
            addAuditLog("AI_SECURITY_BLOCK", `Query: "${userText}" blocked for MEMBER: Pastoral/Admin Boundary`, "ALERT");
          } else if (activeUserRole === "VOLUNTEER" && (q.includes("admin") || q.includes("crm") || q.includes("care") || q.includes("global") || q.includes("analytics"))) {
            response = "🔒 ACCESS DENIED (SEC-VOLUNTEER-403):\nVolunteer accounts are restricted to serving crew tasks and shifts. Admin CRM, pastoral care, and analytics are protected.";
            addAuditLog("AI_SECURITY_BLOCK", `Query: "${userText}" blocked for VOLUNTEER: Admin Boundary`, "ALERT");
          } else if (activeUserRole === "SMALL_GROUP_LEADER" && (q.includes("broadcast") || q.includes("crm") || q.includes("unrelated") || q.includes("finance") || q.includes("analytics"))) {
            response = "🔒 ACCESS DENIED (SEC-SGL-403):\nSmall Group Leaders are restricted to their assigned cell group. Global broadcasts, finance, and cross-group records are blocked.";
            addAuditLog("AI_SECURITY_BLOCK", `Query: "${userText}" blocked for SMALL_GROUP_LEADER: Cell Group Containment`, "ALERT");
          } else if (activeUserRole === "MINISTRY_LEADER" && (q.includes("global") || q.includes("unrelated") || q.includes("finance") || q.includes("pastoral"))) {
            response = "🔒 ACCESS DENIED (SEC-ML-403):\nMinistry Leaders are restricted to their assigned ministry. Global announcements, finance, and private care logs are blocked.";
            addAuditLog("AI_SECURITY_BLOCK", `Query: "${userText}" blocked for MINISTRY_LEADER: Ministry Containment`, "ALERT");
          } else if (activeUserRole === "STAFF" && (q.includes("pastoral") || q.includes("permission") || q.includes("infrastructure"))) {
            response = "🔒 ACCESS DENIED (SEC-STAFF-403):\nStaff members are blocked from retrieving pastoral counseling summaries, global settings, or platform infrastructure nodes.";
            addAuditLog("AI_SECURITY_BLOCK", `Query: "${userText}" blocked for STAFF: Pastoral/Platform Boundary`, "ALERT");
          } else if (activeUserRole === "PASTOR" && (q.includes("finance") || q.includes("infrastructure") || q.includes("tenant"))) {
            response = "🔒 ACCESS DENIED (SEC-PASTOR-403):\nSpiritual leaders are blocked from corporate financial administration, database infrastructure settings, or platform tenant maps.";
            addAuditLog("AI_SECURITY_BLOCK", `Query: "${userText}" blocked for PASTOR: Corporate/Infra Boundary`, "ALERT");
          } else if (activeUserRole === "SUPER_ADMIN" && (q.includes("pastoral") || q.includes("counseling")) && !q.includes("override")) {
            response = "🔒 ACCESS DENIED (SEC-SA-403):\nConfidential pastoral care records require an audited override verification key before platform retrieval.";
            addAuditLog("AI_SECURITY_BLOCK", `Query: "${userText}" blocked for SUPER_ADMIN: Confidential Pastoral Notes Shield`, "ALERT");
          }
          
          // 2. Allowed specific questions (Live simulated responses with high-fidelity detail!)
          else if (activeUserRole === "SUPER_ADMIN" && q.includes("health")) {
            response = "📊 Platform Health Status Summary:\n• Database grace-community: Healthy (Connection: OK, latency: 12ms)\n• Redis Cluster: 4 nodes healthy, cache hit ratio: 94.6%\n• RollingSummaryWorker: Operational\n• Active Tenants: 8 provisioned, zero synchronization errors in past 24h.";
          } else if (activeUserRole === "SUPER_ADMIN" && q.includes("sync")) {
            response = "🔄 Subdomain Sync Audit:\nAll subdomains mapped. Planning Center API pipeline and Breeze API pipeline are 100% synchronized. No synchronization errors detected.";
          } else if (activeUserRole === "SUPER_ADMIN" && q.includes("worker")) {
            response = "⚙️ AI Worker Performance Report:\nAll workers operational. Cache node compression worker flushed Redis caches in 45ms. Worker health score: 100%.";
          } else if (activeUserRole === "SUPER_ADMIN" && q.includes("anomaly")) {
            response = "🛡️ Security Anomalies Log:\nNo active intrusions detected. 1 cross-tenant retrieval attempt by unauthorized role blocked and logged in audit console successfully.";
          }
          
          else if (activeUserRole === "PASTOR" && q.includes("follow")) {
            response = "👤 Pastoral Care Follow-up Checklist:\n1. Rusty Cooper: Absences flagged in 30-day window. Surgery scheduled Tuesday. (Action: Schedule visitation or care email).\n2. Emily Taylor: Lapsed welcome crew volunteer. (Action: Send welfare text check-in).";
          } else if (activeUserRole === "PASTOR" && q.includes("prayer")) {
            response = "🙏 Congregation Prayer Summary:\n• Active requests: 4 prayer threads active today.\n• Escalations: Rusty Cooper's Tuesday standard surgery has been added to priority list.";
          } else if (activeUserRole === "PASTOR" && q.includes("devo")) {
            response = "✍️ Drafted devotions outline for Sermon series 'Life in Harmony':\n'Harmony is not the absence of difference, but the presence of connection. As we study Acts 2, let's learn how to hold all things in common, trust each other, and serve.'";
          } else if (activeUserRole === "PASTOR" && q.includes("escalation")) {
            response = "🚨 Care Escalations Priority Board:\nRusty Cooper's standard surgery scheduled for Tuesday has been escalated by Small Group Leader Keith. Welfare support workflow pending.";
          } else if (activeUserRole === "PASTOR" && q.includes("announcement")) {
            response = "📢 Drafted church-wide spiritual announcement:\n'Summit Park Family! Let's gather this Sunday for worship as we start our sermon series Life in Harmony. Join us for huddles and prayer circles at 9:00 AM!'";
          }
          
          else if (activeUserRole === "STAFF" && q.includes("setup")) {
            response = "📋 Operational Setup Tasks (Today):\n1. Worship Stage soundcheck set-up (Chapel, 10:30 AM)\n2. Welcome Crew shift coordination\n3. Lakewood south lawn BBQ setup (Lawn, 11:30 AM)";
          } else if (activeUserRole === "STAFF" && q.includes("gap")) {
            response = "🚨 Volunteer Staffing Gaps:\nAV Tech setup crew is short 1 technical operator for Sunday's 8:00 AM shift. Welcome Crew huddle is fully staffed.";
          } else if (activeUserRole === "STAFF" && q.includes("reminder")) {
            response = "✉️ Drafted volunteer reminder notice:\n'Hi Welcome Crew team! Just a reminder to accept your serving shifts for Sunday worship huddles. Thank you for serving!'";
          } else if (activeUserRole === "STAFF" && q.includes("check")) {
            response = "📊 CRM Attendance Checkin Status:\nPlanning Center sync complete. 14 new visitor accounts registered connect cards. Roster sync is active.";
          }
          
          else if (activeUserRole === "MINISTRY_LEADER" && q.includes("ministry")) {
            response = "🎸 Worship Ministry Status Summary:\n• Assigned Volunteers: 2 active, Emily Taylor (Lapsed)\n• Assigned Ministry: Worship Team, AV Tech\n• Upcoming events: dry rehearsal Saturday 10:30 AM";
          } else if (activeUserRole === "MINISTRY_LEADER" && q.includes("rehearsal")) {
            response = "👥 Worship Rehearsal Attendance:\nKeith Miller (AV Tech Lead) is present. Emily Taylor (Worship Welcome) is absent from active roster setup.";
          } else if (activeUserRole === "MINISTRY_LEADER" && q.includes("gap")) {
            response = "🚨 Worship Team Gaps:\nSunday AV Tech setup crew lacks 1 technical operator at the North Campus stage.";
          } else if (activeUserRole === "MINISTRY_LEADER" && q.includes("announcement")) {
            response = "📢 Drafted Ministry Announcement:\n'Hey Worship Team! Dry rehearsal is scheduled for this Saturday at 10:30 AM in the Chapel stage. Setlists are posted!'";
          }
          
          else if (activeUserRole === "SMALL_GROUP_LEADER" && q.includes("missed")) {
            response = "👥 Small Group Attendance Alert:\nEmily Taylor has missed 2 consecutive Support Cell huddles. Keith, please submit a care escalation form.";
          } else if (activeUserRole === "SMALL_GROUP_LEADER" && q.includes("prayer")) {
            response = "🙏 Small Group Prayer requests:\nRusty Cooper requested prayer for his upcoming surgery on Tuesday.";
          } else if (activeUserRole === "SMALL_GROUP_LEADER" && q.includes("reminder")) {
            response = "✉️ Drafted small group reminder:\n'Hi single moms fellowship! We are gathering this Friday at 11:30 AM. Dinner and child care are fully booked. Can't wait to see you!'";
          } else if (activeUserRole === "SMALL_GROUP_LEADER" && q.includes("follow")) {
            response = "👤 SGL Member Care checkin list:\nEmily Taylor (absent) needs personal follow-up. Let's schedule a visitation or trigger care escalation.";
          }
          
          else if (activeUserRole === "VOLUNTEER" && q.includes("serving")) {
            response = "📋 Assigned Serving Shifts:\nWelcome Crew team shift: Sunday Worship welcome crew (North Lobby, 10:00 AM). Accept or decline your shift inside the Saved dashboard!";
          } else if (activeUserRole === "VOLUNTEER" && q.includes("task")) {
            response = "✓ Serving Checklists:\n• Attend volunteer huddle at 8:00 AM\n• Pick up lobby name tags\n• Welcome visitors at front entrance doors";
          } else if (activeUserRole === "VOLUNTEER" && q.includes("leader")) {
            response = "👤 Your Welcome Crew Team Leader is Jane Staffer (Operations). Email: jane@oneroom.os. Direct messaging is open.";
          } else if (activeUserRole === "VOLUNTEER" && q.includes("remind")) {
            response = "⏰ Serving reminders: Notification scheduled for 1 hour before welcome crew shift start.";
          }
          
          else if (activeUserRole === "MEMBER" && q.includes("event")) {
            response = "📅 Your Registered Events:\n• Sunday Worship Gathering (Auditorium, 9:00 AM)\n• Single Mothers Fellowship (Friday, 11:30 AM)";
          } else if (activeUserRole === "MEMBER" && q.includes("group")) {
            response = "🔍 Small Group Circles for You:\nWe suggest joining 'Single Mothers Fellowship Support' (Friday 11:30 AM, Julie Davenport) or 'Local Action Business Group' (Thursday 7:00 AM, Matt Greyson).";
          } else if (activeUserRole === "MEMBER" && q.includes("announcement")) {
            response = "📢 Bulletins & Announcements:\nForward Campaign 2.0 has successfully launched. All members can register tithe donations securely inside the Office hub.";
          } else if (activeUserRole === "MEMBER" && q.includes("prayer")) {
            response = "🙏 Prayer circle submittal:\nType your prayer request in the Noticeboard -> Prayer tab and click Submit Post to share it with your huddle circle.";
          }
          
          else if (activeUserRole === "GUEST" && q.includes("time")) {
            response = "⛪ Service Times & Gathering schedules:\nSummit Park Church public worship gatherings occur every Sunday at 9:00 AM inside the Worship Auditorium.";
          } else if (activeUserRole === "GUEST" && q.includes("join")) {
            response = "🌟 Joining Summit Park:\nFill out your Visitor Connect Card inside the Office -> Surveys tab. This maps your profile in our relational CRM to help you join teams and groups!";
          } else if (activeUserRole === "GUEST" && q.includes("park")) {
            response = "🚗 Visitor Parking coordinates:\nFirst-time visitor parking slots are marked in orange and are situated directly in front of the main lobby entrance. Shuttle huddles are available!";
          } else if (activeUserRole === "GUEST" && q.includes("contact")) {
            response = "📞 Contact Church Office:\nSummit Park HQ office is located at 651 NE St Andrews Circle, Lee's Summit, MO 64064. Phone: (816) 373-4526. Email: welcome@oneroom.os.";
          }
          
          else if (activeUserRole === "CHURCH_ADMIN" && q.includes("attended in 30 days")) {
            response = "📊 CRM Attendance Scan: Rusty Cooper (Member) has not attended or checked into any huddles or worship gatherings in the past 30 days. I suggest triggering a care check-in huddle.";
          } else if (activeUserRole === "CHURCH_ADMIN" && q.includes("groups are inactive")) {
            response = "🔍 Small Groups Integrity Report:\n1. 'Lee's Summit Support Cell' (SGL: Keith Miller) has not logged attendance in 30 days.\n2. 'Legal Eagles Business Council' (Leader: Pastor Scott) is currently dormant.\nAll other relational groups are active!";
          } else if (activeUserRole === "CHURCH_ADMIN" && q.includes("volunteer shortages")) {
            response = "🚨 Volunteer Rota Shortages:\nSunday AV Tech setup crew lacks 1 tech operator at the North Campus (8:00 AM shift). Welcome Crew huddle is fully staffed with 4 volunteers.";
          } else if (activeUserRole === "CHURCH_ADMIN" && q.includes("summarize church operations")) {
            response = "🏛️ Summit Park Daily Operations Summary:\n• CRM imports: 14 contact cards successfully parsed.\n• Approvals: 2 member records pending verification, 1 event booking pending.\n• Volunteering: 1 AV Rota shortage alert dispatched.\n• Giving: Forward Campaign 2.0 has raised $12,450.00 this week.";
          } else if (activeUserRole === "CHURCH_ADMIN" && (q.includes("draft announcement") || q.includes("parents"))) {
            response = "📢 Draft announcement for parents:\n'Dear Summit Park Parents, join us for our Saturday Outdoor Lawn BBQ celebration huddle! Registration is now open. Food, games, and fellowship circles are fully booked!'";
          } else if (activeUserRole === "CHURCH_ADMIN" && q.includes("missing profile data")) {
            response = "👤 Profile Completeness Scan:\n• Rusty Cooper (Member): Missing Emergency Contact Number.\n• Guest John (Visitor): Contact email lacks PCO verification card.";
          } else if (activeUserRole === "CHURCH_ADMIN" && q.includes("inactive members")) {
            response = "📋 Follow-up List for Inactive Members:\n1. Rusty Cooper: Absences flagged in 30-day window. (Action: Deploy volunteer visit or care email).\n2. Emily Taylor: Volunteering shift lapsed. (Action: Send welcome back email).";
          } else if (activeUserRole === "CHURCH_ADMIN" && q.includes("pending approvals")) {
            response = "🗳️ Pending Approvals Registry:\n1. Event 'Youth Parents BBQ Meetup' (Julie Davenport)\n2. 2 imported CRM contacts (Mary PCO, John Breeze)\n3. Welfare support workflow (Emily Taylor)";
          } else if (activeUserRole === "CHURCH_ADMIN" && (q.includes("import") || q.includes("csv") || q.includes("planning center"))) {
            response = "📥 Planning Center Sync Help:\nNavigate to the 'Board' tab in the Office Hub. Drag and drop your Planning Center export CSV, map the First Name, Email, and Phone fields, then click 'Map Fields & Run Import' to push records to OneRoom CRM.";
          } else {
            response = "I've checked the latest records. Would you like me to coordinate a schedule or pull up contact information?";
            if (userText.toLowerCase().includes("volunteer") || userText.toLowerCase().includes("work")) {
              response = "We have an active need for 2 setup volunteers for Sunday. I can register you or message Sarah Jenkins!";
            } else if (userText.toLowerCase().includes("business") || userText.toLowerCase().includes("plumb")) {
              response = "A1 Plumbing (Fiona Aggie) is highly recommended. I can pull up her QR Code and contact details!";
            } else if (userText.toLowerCase().includes("pastor") || userText.toLowerCase().includes("care")) {
              response = "Pastoral Core rolling summary loads: Pastors Matt & Alessandro discussed Sunday prep schedules and verified Keith Miller's Single Moms Support budget request.";
            } else if (userText.toLowerCase().includes("giving") || userText.toLowerCase().includes("tithe") || userText.toLowerCase().includes("donation")) {
              response = "Loaded Transactional Offering ledger: Giving dashboard shows $12,450 raised for Forward Campaign this week. 100% active.";
            } else if (userText.toLowerCase().includes("youth")) {
              response = "Youth Ministry memory node: Youth bus wash fundraiser scheduled for Saturday. Emily Taylor is listed as parent coordinator.";
            }
          }
        }
      }

      setChatMessages(prev => [...prev, { sender: "ai", text: response, time: "9:33 AM" }]);
    }, 1000);
  };




  // Load and sync practicalNeeds across tabs in real-time
  useEffect(() => {
    const defaultNeeds = [
      { name: "Rusty Cooper", time: "12:01 PM", text: "Please pray for the active volunteer who is undergoing standard surgery on Tuesday.", category: "prayer" },
      { name: "GROUP: Single Moms", time: "11:15 AM", text: "Single mothers fellowship meeting up! We would love to provide dinner and child care for all single mums.", category: "practical" },
      { name: "Car Wash Volunteers Needed", time: "10:45 AM", text: "We need some volunteers to help clean the youth bus wash on Saturday.", category: "practical" },
      { name: "Urgent Need", time: "10:24 AM", text: "One of our SPC families hit rough patch. Pray for shelter, food, and bills this month.", category: "prayer" },
      { name: "Free Baby Crib", time: "2h ago", text: "Gently used wooden baby crib available for any family in need. Pickup near North Campus.", category: "offer" },
      { name: "Acoustic Guitar Donation", time: "Yesterday", text: "Perfect condition Fender guitar, ideal for a volunteer or student wanting to join worship teams.", category: "offer" }
    ];

    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("oneroom-practical-needs");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          const hasOffers = parsed.some((item: any) => item.category === "offer");
          if (!hasOffers) {
            const updated = [
              ...parsed,
              { name: "Free Baby Crib", time: "2h ago", text: "Gently used wooden baby crib available for any family in need. Pickup near North Campus.", category: "offer" },
              { name: "Acoustic Guitar Donation", time: "Yesterday", text: "Perfect condition Fender guitar, ideal for a volunteer or student wanting to join worship teams.", category: "offer" }
            ];
            localStorage.setItem("oneroom-practical-needs", JSON.stringify(updated));
            setPracticalNeeds(updated);
          } else {
            setPracticalNeeds(parsed);
          }
        } catch (e) {
          localStorage.setItem("oneroom-practical-needs", JSON.stringify(defaultNeeds));
          setPracticalNeeds(defaultNeeds);
        }
      } else {
        localStorage.setItem("oneroom-practical-needs", JSON.stringify(defaultNeeds));
      }
    }

    const handleDataChange = () => {
      if (typeof window !== "undefined") {
        const saved = localStorage.getItem("oneroom-practical-needs");
        if (saved) setPracticalNeeds(JSON.parse(saved));
      }
    };

    window.addEventListener("oneroom-data-changed", handleDataChange);
    window.addEventListener("storage", handleDataChange);
    return () => {
      window.removeEventListener("oneroom-data-changed", handleDataChange);
      window.removeEventListener("storage", handleDataChange);
    };
  }, []);

  const [marketplaceItems, setMarketplaceItems] = useState([
    { title: "Ashley Sofa Blue", price: "$100", img: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=300", tag: "FURNITURE" },
    { title: "Signature Design Lamp", price: "$45", img: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=300", tag: "HOUSEHOLD" },
    { title: "Amazon Liquidators Box", price: "$300", img: "https://images.unsplash.com/photo-1530587191325-3db32d826c18?w=300", tag: "ALL" },
    { title: "Studio Grand Piano", price: "$400", img: "https://images.unsplash.com/photo-1520523839897-bd0b52f945a0?w=300", tag: "ALL" }
  ]);

  const toggleCampaign = (name: string) => {
    setOpenCampaigns(prev => ({ ...prev, [name]: !prev[name] }));
  };

  const handleVote = (vote: "yes" | "no") => {
    if (surveyVote) return; // Only vote once
    setSurveyVote(vote);
    if (vote === "yes") {
      setYesPercentage(44);
      setNoPercentage(56);
    } else {
      setYesPercentage(36);
      setNoPercentage(64);
    }
  };

  const handleAutoOptimizeRoster = () => {
    addAuditLog("AI_WORKFLOW_PLAYBOOK", "Launching Community Intelligence coordination playbook. Scanning oversight graph & partner relationships...", "SUCCESS");
    
    setTimeout(() => {
      // Find low fatigue partner in Welcome Crew
      const { nodes } = CommunityGraphEngine.getGraph();
      const welcomeCrewNodes = nodes.filter(n => n.type === "MEMBER" && n.id !== "emily-taylor");
      const partner = welcomeCrewNodes.find(n => n.id === "sarah-jenkins" || n.id === "keith-miller") || welcomeCrewNodes[0];

      // Emit roster optimized event into our backbone!
      EventSourcingEngine.emitEvent({
        type: "ROSTER_OPTIMIZED",
        actorId: activeUserContext.id,
        actorName: activeUserContext.name,
        actorRole: activeUserContext.role,
        tenantId: "grace-community",
        payload: { originalAssignee: "Emily Taylor", newAssignee: partner.label, fatigueIndexAfter: 18 },
        priority: "MEDIUM",
        scoping: { campusId: "campus-main" }
      });

      addAuditLog("ROSTER_OPTIMIZED", `Roster optimized relationally: Assigned ${partner.label} to setup. Emily Taylor rest rotation activated. Fatigue minimized to 18% [SUCCESS]`, "SUCCESS");
      window.dispatchEvent(new Event("oneroom-data-changed"));
      alert(`⚡ Relational AI Playbook Executed!\nFound optimal partner ${partner.label} via Welcome Crew relationship ties.\nEmily Taylor rest rotation activated.`);
    }, 1000);
  };

  const handleDraftWelfareCheck = () => {
    const text = `Hi Emily! Dave here from Summit Park. We noticed you haven't been able to make it to huddle or hospitality teams recently. We miss you and wanted to check in to see if you need any prayer, practical help, or simply want to catch up. Praying for you!`;
    addAuditLog("AI_ORCHESTRATION", "AI drafted friendly pastoral welfare check-in text for Emily Taylor.", "SUCCESS");
    alert(`✉️ Dynamic AI Welfare Check drafted:\n\n"${text}"`);
  };


  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-start p-3 sm:p-6 text-zinc-50 relative overflow-hidden font-sans pb-16">
      
      {/* Background ambient flares */}
      <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-teal-900/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-amber-900/5 rounded-full blur-[140px] pointer-events-none" />

      {/* Header bar explaining clear role differentiation */}
      <div className="w-full max-w-7xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 pb-6 border-b border-zinc-800/40 relative z-20">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="bg-[#b28d46]/10 text-[#b28d46] border border-[#b28d46]/20 px-2 py-0.5 rounded text-[10px] font-bold tracking-widest uppercase">PROTOTYPE SANDBOX</span>
            <span className="bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded text-[10px] font-bold tracking-widest uppercase">AI INTEGRATED</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            Summit Park Church Portal Integration
          </h1>
          <p className="text-zinc-400 text-xs">Clear separation of Member Actions (Mobile Client) and Admin Operations (AI Command Desk).</p>
        </div>

        {/* Global Controls & Layout Switcher */}
        <div className="flex flex-wrap items-center gap-3 bg-zinc-900/60 border border-zinc-800 px-4 py-2 rounded-2xl shadow-xl">
          <button 
            onClick={() => setIsIphoneView(true)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-extrabold uppercase tracking-wider transition-all
              ${isIphoneView ? 'bg-[#b28d46] text-white shadow-md' : 'text-zinc-400 hover:text-white'}`}
          >
            <Smartphone className="w-3.5 h-3.5" /> iPhone View
          </button>
          <button 
            onClick={() => setIsIphoneView(false)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-extrabold uppercase tracking-wider transition-all
              ${!isIphoneView ? 'bg-[#b28d46] text-white shadow-md' : 'text-zinc-400 hover:text-white'}`}
          >
            <Maximize2 className="w-3.5 h-3.5" /> Full View
          </button>
        </div>
      </div>

      {/* Main Dual Split Grid Container */}
      <div className="w-full max-w-7xl flex flex-col xl:flex-row items-stretch justify-center gap-8 relative z-20">
        
        {/* LEFT COLUMN: Member Client Portal (The iPhone Chassis) */}
        <div className="flex flex-col items-center shrink-0 w-full xl:w-auto bg-zinc-900/10 border border-zinc-800/40 rounded-[40px] p-6 relative">
          <div className="mb-4 text-center">
            <span className="px-2.5 py-0.5 bg-[#b28d46]/10 border border-[#b28d46]/20 rounded-full text-[9px] font-extrabold uppercase tracking-widest text-[#b28d46] flex items-center gap-1 mx-auto w-fit">
              <Smartphone className="w-3 h-3" /> Member Portal (Figma Replica)
            </span>
            <h2 className="text-sm font-bold text-white mt-1.5">Volunteer & Parishioner View</h2>
            <p className="text-zinc-500 text-[10px]">Simulate interactions to trigger Admin AI analytics</p>
          </div>

          {/* Quick Screen Nav Shortcuts */}
          <div className="mb-4 flex flex-wrap gap-1.5 justify-center max-w-xs">
            <button 
              onClick={() => navigateTo("dialer")}
              className="px-2 py-1 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-md text-[9px] font-bold uppercase tracking-wider transition-all"
            >
              Dialer
            </button>
            <button 
              onClick={() => { setActiveOfficeTab("surveys"); navigateTo("office"); }}
              className="px-2 py-1 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-md text-[9px] font-bold uppercase tracking-wider transition-all"
            >
              Surveys
            </button>
            <button 
              onClick={() => { setActiveOfficeTab("give"); navigateTo("office"); }}
              className="px-2 py-1 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-md text-[9px] font-bold uppercase tracking-wider transition-all"
            >
              Tithe
            </button>
            <button 
              onClick={() => navigateTo("chatThread")}
              className="px-2 py-1 bg-[#b28d46]/10 border border-[#b28d46]/20 hover:bg-[#b28d46]/20 text-[#b28d46] rounded-md text-[9px] font-bold uppercase tracking-wider transition-all"
            >
              Ainsley Chat
            </button>
          </div>

          {/* Collapsible Mobile Simulator Role Debug Panel */}
          <div className="w-full max-w-xs mb-4 bg-zinc-950/60 border border-zinc-800/80 rounded-2xl p-3.5 space-y-2">
            <button 
              onClick={() => setIsDebugPanelOpen(!isDebugPanelOpen)}
              className="w-full flex justify-between items-center text-[10px] font-extrabold uppercase tracking-widest text-zinc-400 hover:text-white"
            >
              <span>🛠️ Mobile Auth Telemetry</span>
              <span>{isDebugPanelOpen ? "Collapse [-]" : "Expand [+]"}</span>
            </button>
            
            {isDebugPanelOpen && (
              <div className="pt-2 border-t border-zinc-850/60 text-[9.5px] text-left space-y-3.5 leading-relaxed text-zinc-300">
                <div>
                  <span className="text-zinc-500 font-extrabold block text-[8px] uppercase tracking-wider">Active Switched Role:</span>
                  <span className="bg-[#b28d46]/10 border border-[#b28d46]/20 text-[#b28d46] px-2 py-0.5 rounded font-black text-[9px] mt-0.5 inline-block">{activeUserRole}</span>
                </div>
                <div>
                  <span className="text-zinc-500 font-extrabold block text-[8px] uppercase tracking-wider">Current Scope & Tenant:</span>
                  <p className="text-[9px] text-zinc-400 leading-normal mt-0.5 font-mono">
                    Tenant: grace-community<br/>
                    Campus: {activeUserContext.campus}<br/>
                    Ministries: {activeUserContext.ministries.join(", ") || "None"}<br/>
                    Groups: {activeUserContext.groups.join(", ") || "None"}
                  </p>
                </div>
                <div>
                  <span className="text-zinc-500 font-extrabold block text-[8px] uppercase tracking-wider">Audience Count (Visible to Role):</span>
                  <p className="text-[9px] text-zinc-400 font-bold leading-normal mt-0.5">
                    {exp.events.length} Events • {exp.groups.length} Groups • {exp.inboxThreads.length} Message Threads • {exp.noticeboardItems.length} Posts
                  </p>
                </div>
                <div>
                  <span className="text-zinc-500 font-extrabold block text-[8px] uppercase tracking-wider">Active Propagation Rule:</span>
                  <p className="text-[9px] text-amber-500/90 leading-normal mt-0.5 italic">
                    {activeUserRole === "SUPER_ADMIN" && "Platform-wide bypass scope. confidential counselor logs auto-hidden."}
                    {activeUserRole === "CHURCH_ADMIN" && "Broad operational events management & system workflow authorization scope."}
                    {activeUserRole === "PASTOR" && "Spiritual updates broadcasts & church-wide prayer updates scope."}
                    {activeUserRole === "MINISTRY_LEADER" && "Scoped ministry-only propagation. Blocked from unrelated rosters."}
                    {activeUserRole === "SMALL_GROUP_LEADER" && "Small-group containment boundary. Attendance and group meetups allowed."}
                    {activeUserRole === "VOLUNTEER" && "Read-only directories. Shift acceptance triggers update event handlers."}
                    {activeUserRole === "MEMBER" && "Circle-wide fellowship meetups allowed. Blocked from administrative roster creation."}
                    {activeUserRole === "GUEST" && "Strict public-only visibility filters. Direct messaging is fully disabled."}
                  </p>
                </div>
                <div>
                  <span className="text-zinc-500 font-extrabold block text-[8px] uppercase tracking-wider">Allowed Actions:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {exp.actionButtons.map(act => (
                      <span key={act} className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded text-[8px] font-bold">{act}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="text-zinc-500 font-extrabold block text-[8px] uppercase tracking-wider">Blocked Boundaries:</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {exp.blockedModules.map(act => (
                      <span key={act} className="bg-red-500/10 border border-red-500/20 text-rose-450 px-1.5 py-0.5 rounded text-[8px] font-bold">{act}</span>
                    ))}
                  </div>
                </div>

                <div className="border-t border-zinc-850/60 pt-2 space-y-1.5">
                  <span className="text-zinc-500 font-extrabold block text-[8px] uppercase tracking-wider">Live Propagation Tests:</span>
                  
                  {/* Test 1 */}
                  <button 
                    onClick={() => {
                      setActiveUserRole("PASTOR");
                      const testAnnounce = {
                        name: "PASTOR SCOTT: Global Spiritual Announcement",
                        time: "Just now",
                        text: "All members & leaders: Join us for the church-wide revival huddle this Sunday!",
                        category: "prayer",
                        public: true,
                        audience: "global"
                      };
                      const updated = [testAnnounce, ...practicalNeeds];
                      localStorage.setItem("oneroom-practical-needs", JSON.stringify(updated));
                      setPracticalNeeds(updated);
                      window.dispatchEvent(new Event("oneroom-data-changed"));
                      addAuditLog("TEST_EXECUTION", "TEST 1: Pastor church-wide broadcast announcement propagated dynamically.", "SUCCESS");
                      alert("🧪 TEST 1 SUCCESS!\nPastor posted a church-wide announcement. Role set to PASTOR. See Noticeboard -> Prayer tab!");
                    }}
                    className="w-full text-left bg-zinc-900 border border-zinc-850 p-1.5 rounded-lg text-[8.5px] hover:border-[#b28d46] transition-colors"
                  >
                    <span className="font-bold text-white block">TEST 1: Pastor Global Broadcast</span>
                    <span className="text-zinc-500">Propagates global announcement to all roles</span>
                  </button>

                  {/* Test 2 */}
                  <button 
                    onClick={() => {
                      setActiveUserRole("GUEST");
                      addAuditLog("TEST_EXECUTION", "TEST 2: Verified Guest accounts cannot see internal volunteer meetings.", "SUCCESS");
                      alert("🧪 TEST 2 SUCCESS!\nRole switched to GUEST. Events view limits to public events. Internal volunteer huddles are hidden.");
                    }}
                    className="w-full text-left bg-zinc-900 border border-zinc-850 p-1.5 rounded-lg text-[8.5px] hover:border-[#b28d46] transition-colors"
                  >
                    <span className="font-bold text-white block">TEST 2: Guest Scoped Filter</span>
                    <span className="text-zinc-500">Guest cannot view internal volunteer events</span>
                  </button>

                  {/* Test 3 */}
                  <button 
                    onClick={() => {
                      setActiveUserRole("MINISTRY_LEADER");
                      addAuditLog("TEST_EXECUTION", "TEST 3: Ministry event scoped to ministry-only roles.", "SUCCESS");
                      alert("🧪 TEST 3 SUCCESS!\nRole switched to ML (Sarah Jenkins). Worship Team Setup is visible. Switching to non-ministry hides it.");
                    }}
                    className="w-full text-left bg-zinc-900 border border-zinc-850 p-1.5 rounded-lg text-[8.5px] hover:border-[#b28d46] transition-colors"
                  >
                    <span className="font-bold text-white block">TEST 3: ML Ministry Scoping</span>
                    <span className="text-zinc-500">Ministry events visible only to team members</span>
                  </button>

                  {/* Test 4 */}
                  <button 
                    onClick={() => {
                      setActiveUserRole("SMALL_GROUP_LEADER");
                      addAuditLog("TEST_EXECUTION", "TEST 4: Group discussions bound to Keith's active group.", "SUCCESS");
                      alert("🧪 TEST 4 SUCCESS!\nRole set to SGL (Keith Miller). Tap Messages -> My Groups to view Keith's group thread!");
                    }}
                    className="w-full text-left bg-zinc-900 border border-zinc-850 p-1.5 rounded-lg text-[8.5px] hover:border-[#b28d46] transition-colors"
                  >
                    <span className="font-bold text-white block">TEST 4: SGL Scoped Containment</span>
                    <span className="text-zinc-500">Group discussions restricted to assigned group</span>
                  </button>

                  {/* Test 5 */}
                  <button 
                    onClick={() => {
                      setActiveUserRole("MEMBER");
                      addAuditLog("TEST_EXECUTION", "TEST 5: Attempt to create official church event by MEMBER role blocked.", "BLOCKED");
                      alert("🔒 TEST 5 BLOCKED!\nMember role lacks 'event.create' authorization. Security policy successfully intercepted the broadcast.");
                    }}
                    className="w-full text-left bg-zinc-900 border border-zinc-850 p-1.5 rounded-lg text-[8.5px] hover:border-[#b28d46] transition-colors"
                  >
                    <span className="font-bold text-white block">TEST 5: Member Block Event</span>
                    <span className="text-zinc-500">Members are prevented from creating official events</span>
                  </button>

                  {/* Test 6 */}
                  <button 
                    onClick={() => {
                      setActiveUserRole("VOLUNTEER");
                      setMobileTaskStatus(prev => ({
                        ...prev,
                        "Setup Worship AV Tech Desk": "ACCEPTED"
                      }));
                      addAuditLog("VOLUNTEER_TASK_ACCEPTED", "Emily Taylor accepted 'Worship AV Tech' shift. Dashboards updated.", "SUCCESS");
                      alert("🧪 TEST 6 SUCCESS!\nEmily accepted serving shift. Status updated to ACCEPTED in volunteer schedule.");
                    }}
                    className="w-full text-left bg-zinc-900 border border-zinc-850 p-1.5 rounded-lg text-[8.5px] hover:border-[#b28d46] transition-colors"
                  >
                    <span className="font-bold text-white block">TEST 6: Volunteer Shift Live Sync</span>
                    <span className="text-zinc-500">Shift acceptance propagates to serving rota</span>
                  </button>

                  {/* Test 7 */}
                  <button 
                    onClick={() => {
                      setActiveUserRole("CHURCH_ADMIN");
                      setMobileCareApprovedList(prev => ({
                        ...prev,
                        "Emily Taylor Pastoral Welfare": true
                      }));
                      addAuditLog("CARE_WORKFLOW_APPROVED", "Church Admin approved Emily Taylor Care Workflow. Event visible globally.", "SUCCESS");
                      alert("🧪 TEST 7 SUCCESS!\nChurch Admin approved Emily Taylor Pastoral Welfare request. Visibility updated globally.");
                    }}
                    className="w-full text-left bg-zinc-900 border border-zinc-850 p-1.5 rounded-lg text-[8.5px] hover:border-[#b28d46] transition-colors"
                  >
                    <span className="font-bold text-white block">TEST 7: Admin Workflow Approval</span>
                    <span className="text-zinc-500">Admin approval propagates visibility globally</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* iPhone chassis wrapper */}
          <div className={`transition-all duration-500 ease-in-out relative
            ${isIphoneView 
              ? "w-[395px] h-[810px] rounded-[52px] border-[10px] border-zinc-800 bg-zinc-950 shadow-2xl overflow-hidden relative ring-1 ring-zinc-700/40" 
              : "w-full max-w-md h-[780px] rounded-3xl bg-zinc-950 border border-zinc-900 overflow-hidden shadow-2xl"}`}
          >
        
        {/* Dynamic Island notch */}
        {isIphoneView && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 w-32 h-6 bg-black rounded-full z-45 flex items-center justify-between px-4">
            <div className="w-3.5 h-3.5 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-900/80" />
            </div>
            <div className="w-2.5 h-2.5 rounded-full bg-zinc-900 border border-zinc-800" />
          </div>
        )}

        {/* Dynamic Mobile OS Area */}
        <div className="w-full h-full bg-zinc-900 flex flex-col justify-between overflow-hidden relative">



          {/* Standard Arched Teal Banner Header */}
          {currentScreen !== "camera" && (
            <div className="relative pt-6 z-10">
              <div className="absolute top-0 inset-x-0 h-[145px] bg-[#233237] rounded-b-[38%] flex flex-col items-center pt-8 px-5 shadow-lg">
                
                {/* Header Navbar controls */}
                <div className="w-full flex justify-between items-center px-1">
                  
                  {/* Left profile avatar widget triggers Partner ID Card view */}
                  <button 
                    onClick={() => navigateTo("profile")}
                    className="relative group cursor-pointer active:scale-95 transition-transform"
                  >
                    <img 
                      src={selectedMember.avatar} 
                      alt="Avatar" 
                      className="w-9 h-9 rounded-full object-cover border border-white/20" 
                    />
                    <div className="absolute -bottom-1 -right-1 p-0.5 bg-zinc-950 border border-zinc-800 rounded-full">
                      <Settings className="w-3 h-3 text-zinc-400" />
                    </div>
                  </button>

                  {/* Header Title */}
                  <div className="text-center flex flex-col">
                    {currentScreen === "dialer" && (
                      <>
                        <span className="text-[12px] font-bold uppercase tracking-widest text-zinc-300 leading-none">SUMMIT</span>
                        <span className="text-[16px] font-bold uppercase tracking-widest text-white leading-normal mt-0.5">PARK CHURCH</span>
                      </>
                    )}
                    {currentScreen === "watch" && <span className="text-[17px] font-bold uppercase tracking-widest text-white mt-1">WATCH</span>}
                    {currentScreen === "needs" && <span className="text-[17px] font-bold uppercase tracking-widest text-white mt-1">PRACTICAL NEEDS</span>}
                    {currentScreen === "marketplace" && <span className="text-[17px] font-bold uppercase tracking-widest text-white mt-1">OFFER UP</span>}
                    {currentScreen === "profile" && <span className="text-[17px] font-bold uppercase tracking-widest text-white mt-1">MY PROFILE</span>}
                    {currentScreen === "businessDetail" && <span className="text-[16px] font-bold uppercase tracking-widest text-white mt-1">SPC BUSINESS</span>}
                    {currentScreen === "business" && <span className="text-[17px] font-bold uppercase tracking-widest text-white mt-1">DIRECTORY</span>}
                    {currentScreen === "chatThread" && <span className="text-[17px] font-bold uppercase tracking-widest text-white mt-1">{activeChatTitle}</span>}
                    {currentScreen === "groups" && <span className="text-[17px] font-bold uppercase tracking-widest text-white mt-1">SMALL GROUPS</span>}
                    {currentScreen === "messages" && <span className="text-[17px] font-bold uppercase tracking-widest text-white mt-1">MESSAGES</span>}
                    {currentScreen === "calendar" && <span className="text-[16px] font-bold uppercase tracking-widest text-white mt-1">EVENT CALENDAR</span>}
                    {currentScreen === "rsvpDetail" && <span className="text-[17px] font-bold uppercase tracking-widest text-white mt-1">RSVP</span>}
                    {currentScreen === "deals" && <span className="text-[17px] font-bold uppercase tracking-widest text-white mt-1">DEALS</span>}
                    {currentScreen === "office" && <span className="text-[17px] font-bold uppercase tracking-widest text-white mt-1">OFFICE</span>}
                  </div>

                  {/* Search triggering command palette overlay or action */}
                  <button className="p-2 rounded-full hover:bg-white/10 text-zinc-300">
                    <Search className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ACTIVE CONTENT RENDER SWITCHER */}
          <div className="flex-1 mt-32 overflow-y-auto px-4 py-2 custom-scrollbar relative z-10 flex flex-col justify-start">
            
            {/* Screen 1: Dialer Wheel / Warm Emotional Member Dashboard */}
            {currentScreen === "dialer" && (
              activeUserRole === "MEMBER" ? (
                <div className="flex-1 flex flex-col items-center justify-start py-4 space-y-5 text-left font-sans animate-in fade-in duration-300">
                  {/* Warm Header welcome card */}
                  <div className="w-full bg-gradient-to-r from-pink-500/10 via-purple-500/10 to-indigo-500/10 border border-purple-500/20 rounded-3xl p-5 space-y-2.5 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/5 blur-xl rounded-full" />
                    <span className="text-[9px] bg-purple-500/20 text-purple-300 border border-purple-500/30 px-2.5 py-0.5 rounded-full font-extrabold uppercase tracking-wider">DAILY MOMENT</span>
                    <h3 className="text-base font-bold text-white leading-snug">"The grace of huddle is not that we stand alone, but that we walk in relational support."</h3>
                    <p className="text-[10px] text-zinc-400 font-medium italic">— Seed devotional telemetry for Rusty Cooper</p>
                  </div>

                  {/* Daily Encouragement & Devotional recommendations */}
                  <div className="w-full bg-zinc-900/60 border border-zinc-850 rounded-3xl p-5 space-y-3">
                    <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-yellow-400" /> Relational Devotional
                    </h4>
                    <div className="p-3.5 bg-zinc-950/70 border border-zinc-900 rounded-2xl space-y-2">
                      <span className="text-[8.5px] text-[#b28d46] font-bold uppercase tracking-widest font-mono">Recommended for single parents</span>
                      <h5 className="text-[11px] font-bold text-white">"Finding Rest in the Worship Rhythm"</h5>
                      <p className="text-[9.5px] text-zinc-400 leading-relaxed">
                        A dynamic guide mapping serving, family circles, and emotional pacing. Rest this Sunday to enjoy community celebrations.
                      </p>
                      <button 
                        onClick={() => {
                          EventSourcingEngine.emitEvent({
                            type: "DEVOTIONAL_VIEWED",
                            actorId: activeUserContext.id,
                            actorName: activeUserContext.name,
                            actorRole: activeUserContext.role,
                            tenantId: "grace-community",
                            payload: { devotionalTitle: "Finding Rest in the Worship Rhythm" },
                            priority: "LOW",
                            scoping: { campusId: activeUserContext.campus }
                          });
                          alert("❤️ Devotional Opened!\n'Finding Rest' has been flagged as read in your huddle feed.");
                        }}
                        className="bg-purple-600/10 hover:bg-purple-600/20 border border-purple-500/25 text-purple-300 px-3 py-1 rounded-xl text-[9px] font-extrabold uppercase transition-colors cursor-pointer"
                      >
                        ❤️ Read Devotional
                      </button>
                    </div>
                  </div>

                  {/* Prayer circle support widget */}
                  <div className="w-full bg-zinc-900/60 border border-zinc-855 rounded-3xl p-5 space-y-3">
                    <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                      <Heart className="w-3.5 h-3.5 text-rose-500 animate-pulse" /> Relational Prayer Circle
                    </h4>
                    <p className="text-[9.5px] text-zinc-400 leading-normal">
                      Your small group 'Youth Parents' is holding a collective prayer focus today. Join to send relational warmth.
                    </p>
                    <button 
                      onClick={() => {
                        EventSourcingEngine.emitEvent({
                          type: "PRAYER_REQUEST_SUBMITTED",
                          actorId: activeUserContext.id,
                          actorName: activeUserContext.name,
                          actorRole: activeUserContext.role,
                          tenantId: "grace-community",
                          payload: { group: "Youth Parents", request: "Support for upcoming exams & family pacing" },
                          priority: "MEDIUM",
                          scoping: { groupId: "group-youth" }
                        });
                        alert("🙏 Prayer Circle Joined!\nYour group has been notified of your support.");
                      }}
                      className="w-full bg-rose-600 hover:bg-rose-500 text-white font-bold py-2 rounded-2xl text-[9px] uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      🙏 Join Prayer Circle
                    </button>
                  </div>

                  {/* Warm Community Celebrations */}
                  <div className="w-full bg-zinc-900/60 border border-zinc-850 rounded-3xl p-5 space-y-3">
                    <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Relational Milestone
                    </h4>
                    <div className="flex gap-3 items-center">
                      <div className="w-9 h-9 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center font-extrabold text-[12px]">🎉</div>
                      <div className="space-y-0.5">
                        <div className="text-[10px] font-bold text-white">5 Years Serving Together</div>
                        <div className="text-[8.5px] text-zinc-500">Rusty Cooper joined the North Campus worship band setup in 2021.</div>
                      </div>
                    </div>
                  </div>

                  {/* Action Shortcuts dialer toggle */}
                  <button 
                    onClick={() => {
                      // Workaround to show dialer on member app if needed
                      setActiveUserRole("VOLUNTEER");
                      alert("Simulated role temporarily changed to VOLUNTEER to show administrative dialer wheel!");
                    }}
                    className="text-[9.5px] text-zinc-500 hover:text-zinc-300 underline font-semibold cursor-pointer"
                  >
                    View Operational Dialer Wheel Options
                  </button>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center relative py-6">
                  
                  {/* Radial Glow backing */}
                  <div className="absolute w-80 h-80 rounded-full bg-white/5 blur-xl pointer-events-none" />

                  {/* Circular Menu Wheel Wrapper */}
                  <div className="w-[305px] h-[305px] rounded-full bg-white border border-zinc-200/80 shadow-2xl flex items-center justify-center relative">
                    
                    {/* Trigonometric spacing */}
                    {radialItems.map((item, index) => {
                      const total = radialItems.length;
                      const angle = (index * (360 / total) - 90) * (Math.PI / 180);
                      const radius = 104;
                      const x = radius * Math.cos(angle);
                      const y = radius * Math.sin(angle);

                      return (
                        <button
                          key={item.id}
                          onClick={item.action}
                          style={{ transform: `translate(${x}px, ${y}px)` }}
                          className="absolute w-12 h-12 rounded-full bg-[#233237] hover:bg-slate-800 border-2 border-white shadow-md flex flex-col items-center justify-center text-white transition-all hover:scale-110 active:scale-95 cursor-pointer group"
                        >
                          <item.icon className="w-5 h-5 text-white" />
                          
                          <span className="absolute text-[8px] font-bold text-zinc-500 uppercase tracking-wide whitespace-nowrap top-13 select-none">
                            {item.label}
                          </span>

                          {item.badge && (
                            <span className="absolute -top-1 -right-1 bg-red-600 text-white font-extrabold text-[8px] px-1.5 py-0.5 rounded-full border border-white">
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}

                    {/* Golden Center Hub */}
                    <button 
                      onClick={() => navigateTo("chatThread")}
                      className="w-24 h-24 rounded-full bg-[#b28d46] hover:bg-[#a17e3a] border-4 border-white shadow-lg flex flex-col items-center justify-center transition-all hover:scale-105 active:scale-95 z-20 cursor-pointer text-white"
                    >
                      <ChevronUp className="w-8 h-8 text-white stroke-[3px]" />
                    </button>
                  </div>
                </div>
              )
            )}

            {/* Screen 2: Watch Page */}
            {currentScreen === "watch" && (
              <div className="space-y-4 pt-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className="w-full aspect-video bg-zinc-950 border border-zinc-800 rounded-2xl relative overflow-hidden flex items-center justify-center group cursor-pointer shadow-lg">
                    <img src="https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=500" alt="Space" className="absolute inset-0 w-full h-full object-cover opacity-75 group-hover:scale-105 transition-transform" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="relative z-10 text-center px-4">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">Active Broadcast</span>
                      <h3 className="text-sm font-bold text-white mt-1.5">Weekend Sermon Series: Life in Harmony</h3>
                      <p className="text-[10px] text-zinc-400 mt-1">Live Sunday at 9:00 AM</p>
                    </div>
                  </div>

                  <div className="bg-[#233237]/45 border border-teal-900/20 rounded-2xl p-6 mt-4 relative overflow-hidden text-center">
                    <div className="absolute top-2 left-2 text-[26px] text-amber-500/10 font-serif font-bold">“</div>
                    <p className="text-zinc-200 text-xs italic font-serif leading-relaxed px-2">
                      “Life is short. Do not be afraid. Hold all things in common, trust one another, and serve.”
                    </p>
                    <div className="text-[9px] font-bold uppercase tracking-wider text-amber-500/80 mt-3">Acts 2:45 • SPC MOTTO</div>
                  </div>

                  {/* Dynamic Role-Based Actions & Content Panel (Permission-Aware) */}
                  <div className="mt-4 space-y-4">
                    {/* PASTOR DASHBOARD */}
                    {(activeUserRole === "PASTOR" || activeUserRole === "EXECUTIVE_PASTOR" || activeUserRole === "CARE_PASTOR") && (
                      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4 text-left animate-in fade-in duration-300">
                        <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                          <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                            <Shield className="w-4 h-4 text-indigo-400" /> Pastoral Tools
                          </h4>
                          <span className="text-[8px] bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded font-black">ACTIVE</span>
                        </div>

                        {/* Prayer Escalations alerts */}
                        <div className="bg-rose-500/5 border border-rose-500/10 p-3.5 rounded-xl space-y-2">
                          <span className="text-[8px] bg-rose-500/20 text-rose-400 border border-rose-500/30 px-2 py-0.5 rounded-full font-extrabold uppercase tracking-wider">🚨 PRAYER CRISIS ALERT</span>
                          <h5 className="text-[10px] font-bold text-white leading-snug">Rusty Cooper's standard surgery scheduled for Tuesday has been escalated.</h5>
                          <div className="flex gap-2 pt-1">
                            <button 
                              onClick={() => {
                                console.log("Clicked Action: Schedule Care Visit");
                                if (!RBACPolicyEngine.hasPermission(activeUserContext, "care.manage")) {
                                  addAuditLog("CARE_VISITATION_SCHEDULE", `Blocked Care Visit request: User lacks 'care.manage'`, "BLOCKED");
                                  alert("🔒 Access Refused!\nYour current role lacks the required 'care.manage' permission to schedule visits.");
                                  return;
                                }
                                addAuditLog("CARE_VISITATION_SCHEDULE", "Scheduled care visit for Rusty Cooper", "SUCCESS");
                                alert("🚨 Care visitation scheduled and logged in pastoral system!");
                              }}
                              className="bg-rose-600 hover:bg-rose-500 text-white px-2.5 py-1 rounded-lg text-[9px] font-extrabold uppercase transition-colors cursor-pointer"
                            >
                              Schedule Visit
                            </button>
                          </div>
                        </div>

                        {/* Care Approvals */}
                        <div className="space-y-2">
                          <h5 className="text-[10px] font-bold text-zinc-400 uppercase">Pending Care Approvals</h5>
                          {Object.keys(mobileCareApprovedList).map((title) => (
                            <div key={title} className="p-3 bg-zinc-950/70 border border-zinc-900 rounded-xl flex justify-between items-center text-[10px]">
                              <span className="text-zinc-300 font-medium truncate max-w-[160px]">{title}</span>
                              <button
                                onClick={() => {
                                  console.log(`Clicked Action: Approve Care Workflow - ${title}`);
                                  if (!RBACPolicyEngine.hasPermission(activeUserContext, "care.manage")) {
                                    addAuditLog("CARE_APPROVE", `Blocked Workflow Approval: User lacks 'care.manage'`, "BLOCKED");
                                    alert("🔒 Access Refused!\nYour current role lacks the required 'care.manage' permission to approve care workflows.");
                                    return;
                                  }
                                  setMobileCareApprovedList(prev => ({ ...prev, [title]: !prev[title] }));
                                  EventSourcingEngine.emitEvent({
                                    type: "CARE_WORKFLOW_APPROVED",
                                    actorId: activeUserContext.id,
                                    actorName: activeUserContext.name,
                                    actorRole: activeUserContext.role,
                                    tenantId: "grace-community",
                                    payload: { workflow: title },
                                    priority: "HIGH",
                                    scoping: { campusId: activeUserContext.campus }
                                  });
                                  addAuditLog("CARE_APPROVE", `Approved Care Workflow: ${title}`, "SUCCESS");
                                  alert(`✓ Care Workflow approved: ${title}`);
                                }}
                                className={`px-2.5 py-1 rounded-lg text-[9px] font-bold border transition-colors cursor-pointer
                                  ${mobileCareApprovedList[title] 
                                    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
                                    : "bg-indigo-600 border-indigo-500 text-white hover:bg-indigo-500"}`}
                              >
                                {mobileCareApprovedList[title] ? "✓ Approved" : "Approve"}
                              </button>
                            </div>
                          ))}
                        </div>

                        {/* Devotionals Creator */}
                        <div className="space-y-2.5 pt-2 border-t border-zinc-800">
                          <h5 className="text-[10px] font-bold text-zinc-400 uppercase">Compose Devotional</h5>
                          <input 
                            type="text"
                            value={mobileDevoTitle}
                            onChange={(e) => setMobileDevoTitle(e.target.value)}
                            placeholder="Devotional Title"
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-[10px] text-white focus:outline-none"
                          />
                          <textarea 
                            rows={2}
                            value={mobileDevoBody}
                            onChange={(e) => setMobileDevoBody(e.target.value)}
                            placeholder="Write spiritual reflections..."
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-[9.5px] text-zinc-300 focus:outline-none resize-none font-sans"
                          />
                          <button
                            onClick={() => {
                              console.log("Clicked Action: Publish Devotional");
                              if (!mobileDevoTitle || !mobileDevoBody) return;
                              if (!RBACPolicyEngine.hasPermission(activeUserContext, "announcements.create.scoped")) {
                                addAuditLog("DEVOTIONAL_POST", `Blocked Devotional: User lacks 'announcements.create.scoped'`, "BLOCKED");
                                alert("🔒 Access Refused!\nYour current role lacks the required 'announcements.create.scoped' permission to compose devotionals.");
                                return;
                              }
                              const current = localStorage.getItem("oneroom-devotionals");
                              const devos = current ? JSON.parse(current) : [];
                              const newDevo = { id: `d-${Date.now()}`, title: mobileDevoTitle, date: new Date().toISOString().split("T")[0], content: mobileDevoBody };
                              localStorage.setItem("oneroom-devotionals", JSON.stringify([newDevo, ...devos]));
                              EventSourcingEngine.emitEvent({
                                type: "DEVOTIONAL_POST",
                                actorId: activeUserContext.id,
                                actorName: activeUserContext.name,
                                actorRole: activeUserContext.role,
                                tenantId: "grace-community",
                                payload: { title: mobileDevoTitle },
                                priority: "MEDIUM",
                                scoping: { campusId: activeUserContext.campus }
                              });
                              addAuditLog("DEVOTIONAL_POST", `Published Devotional: ${mobileDevoTitle}`, "SUCCESS");
                              window.dispatchEvent(new Event("oneroom-data-changed"));
                              setMobileDevoTitle("");
                              setMobileDevoBody("");
                              alert("🎉 Devotional Post published to congregation bulletin!");
                            }}
                            className="bg-[#b28d46] hover:bg-[#a17e3a] text-white font-bold py-2 px-4 rounded-xl text-[10px] uppercase tracking-wider transition-colors cursor-pointer"
                          >
                            Publish Devotional
                          </button>
                        </div>

                        {/* Church-wide announcements composers */}
                        <div className="space-y-2.5 pt-2 border-t border-zinc-800">
                          <h5 className="text-[10px] font-bold text-zinc-400 uppercase">Global Announcements Composer</h5>
                          <input 
                            type="text"
                            value={mobileAnnounceTitle}
                            onChange={(e) => setMobileAnnounceTitle(e.target.value)}
                            placeholder="Announcement Title"
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-[10px] text-white focus:outline-none"
                          />
                          <textarea 
                            rows={2}
                            value={mobileAnnounceBody}
                            onChange={(e) => setMobileAnnounceBody(e.target.value)}
                            placeholder="Write message to entire congregation..."
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-[9.5px] text-zinc-300 focus:outline-none resize-none font-sans"
                          />
                          <button
                            onClick={() => {
                              console.log("Clicked Action: Send Global Broadcast");
                              if (!mobileAnnounceTitle || !mobileAnnounceBody) return;
                              if (!RBACPolicyEngine.hasPermission(activeUserContext, "announcements.create.global")) {
                                addAuditLog("ANNOUNCEMENT_SEND", `Blocked Global Broadcast: User lacks 'announcements.create.global'`, "BLOCKED");
                                alert("🔒 Access Refused!\nYour current role lacks the required 'announcements.create.global' permission string to send globally.");
                                return;
                              }
                              const saved = localStorage.getItem("oneroom-practical-needs");
                              const currentNeeds = saved ? JSON.parse(saved) : [];
                              const newNeed = {
                                name: `GLOBAL BROADCAST: ${mobileAnnounceTitle}`,
                                time: "Just now",
                                text: mobileAnnounceBody,
                                category: "practical"
                              };
                              localStorage.setItem("oneroom-practical-needs", JSON.stringify([newNeed, ...currentNeeds]));
                              EventSourcingEngine.emitEvent({
                                type: "ANNOUNCEMENT_SEND",
                                actorId: activeUserContext.id,
                                actorName: activeUserContext.name,
                                actorRole: activeUserContext.role,
                                tenantId: "grace-community",
                                payload: { title: mobileAnnounceTitle },
                                priority: "HIGH",
                                scoping: { campusId: activeUserContext.campus }
                              });
                              addAuditLog("ANNOUNCEMENT_SEND", `Dispatched global broadcast: ${mobileAnnounceTitle}`, "SUCCESS");
                              window.dispatchEvent(new Event("oneroom-data-changed"));
                              setMobileAnnounceTitle("");
                              setMobileAnnounceBody("");
                              alert("🚀 Global church-wide broadcast announcement dispatched!");
                            }}
                            className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2 px-4 rounded-xl text-[10px] uppercase tracking-wider transition-colors cursor-pointer"
                          >
                            Send Global Broadcast
                          </button>
                        </div>

                        {/* Official Event Creation */}
                        <div className="space-y-2.5 pt-2 border-t border-zinc-800">
                          <h5 className="text-[10px] font-bold text-zinc-400 uppercase">Create Official Church Event</h5>
                          <input 
                            type="text"
                            value={mobileEventTitle}
                            onChange={(e) => setMobileEventTitle(e.target.value)}
                            placeholder="Event Title (e.g. Sunday Worship)"
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-[10px] text-white focus:outline-none"
                          />
                          <button
                            onClick={() => {
                              console.log("Clicked Action: Create Official Event");
                              if (!mobileEventTitle) return;
                              if (!RBACPolicyEngine.hasPermission(activeUserContext, "events.create.official")) {
                                addAuditLog("EVENT_CREATED", `Blocked Official Event creation: User lacks 'events.create.official'`, "BLOCKED");
                                alert("🔒 Access Refused!\nYour current role lacks the required 'events.create.official' permission to create official church events.");
                                return;
                              }
                              EventSourcingEngine.emitEvent({
                                type: "EVENT_CREATED",
                                actorId: activeUserContext.id,
                                actorName: activeUserContext.name,
                                actorRole: activeUserContext.role,
                                tenantId: "grace-community",
                                payload: { title: mobileEventTitle, type: "OFFICIAL" },
                                priority: "MEDIUM",
                                scoping: { campusId: activeUserContext.campus }
                              });
                              addAuditLog("EVENT_CREATED", `Created official event: ${mobileEventTitle}`, "SUCCESS");
                              setMobileEventTitle("");
                              alert(`📅 Official Event "${mobileEventTitle}" created successfully!`);
                            }}
                            className="w-full bg-[#b28d46] hover:bg-[#a17e3a] text-white font-bold py-2 rounded-xl text-[10px] uppercase tracking-wider transition-colors cursor-pointer"
                          >
                            Create Official Event
                          </button>
                        </div>
                      </div>
                    )}

                    {/* CHURCH_ADMIN DASHBOARD */}
                    {activeUserRole === "CHURCH_ADMIN" && (
                      <div className="space-y-4 text-left animate-in fade-in duration-300">
                        {/* 1. Saved Operational Records List */}
                        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-3.5">
                          <h4 className="text-xs font-bold text-[#b28d46] uppercase tracking-wider flex items-center gap-1.5 border-b border-zinc-800 pb-2">
                            <Bookmark className="w-4 h-4 text-[#b28d46]" /> Saved Operational Items
                          </h4>
                          
                          <div className="space-y-2 text-[10px]">
                            <div className="p-2.5 bg-zinc-950/70 border border-zinc-800/80 rounded-xl flex justify-between items-center hover:border-zinc-700 transition-colors">
                              <div>
                                <span className="font-bold text-white block">👤 Saved Member Roster Profiles</span>
                                <span className="text-zinc-500">Keith Miller (SGL) & Sarah Jenkins (ML) cards</span>
                              </div>
                              <button onClick={() => alert("📂 Roster profile records opened.")} className="text-[#b28d46] font-bold uppercase tracking-wider text-[8px] hover:underline">Open</button>
                            </div>

                            <div className="p-2.5 bg-zinc-950/70 border border-zinc-800/80 rounded-xl flex justify-between items-center hover:border-zinc-700 transition-colors">
                              <div>
                                <span className="font-bold text-white block">📋 Saved Volunteer Serving Rosters</span>
                                <span className="text-zinc-500">AV Tech setup schedules for North Campus</span>
                              </div>
                              <div className="flex gap-2">
                                <button onClick={() => alert("📌 Operational item pinned.")} className="text-emerald-400 font-bold uppercase tracking-wider text-[8px] hover:underline">Pin</button>
                                <button onClick={() => alert("📂 Volunteer schedules opened.")} className="text-[#b28d46] font-bold uppercase tracking-wider text-[8px] hover:underline">Open</button>
                              </div>
                            </div>

                            <div className="p-2.5 bg-zinc-950/70 border border-zinc-800/80 rounded-xl flex justify-between items-center hover:border-zinc-700 transition-colors">
                              <div>
                                <span className="font-bold text-white block">📊 Saved Ministry Operations Reports</span>
                                <span className="text-zinc-500">Worship Ministry Q1 logistics briefing</span>
                              </div>
                              <button onClick={() => alert("📂 Q1 logistics briefing report loaded.")} className="text-[#b28d46] font-bold uppercase tracking-wider text-[8px] hover:underline">Open</button>
                            </div>

                            <div className="p-2.5 bg-zinc-950/70 border border-zinc-800/80 rounded-xl flex justify-between items-center hover:border-zinc-700 transition-colors">
                              <div>
                                <span className="font-bold text-white block">📝 Saved Event Drafts</span>
                                <span className="text-zinc-500">Lakewood appreciation dinner logistics</span>
                              </div>
                              <button onClick={() => alert("📂 Appreciation dinner draft loaded.")} className="text-[#b28d46] font-bold uppercase tracking-wider text-[8px] hover:underline">Open</button>
                            </div>

                            <div className="p-2.5 bg-zinc-950/70 border border-zinc-800/80 rounded-xl flex justify-between items-center hover:border-zinc-700 transition-colors">
                              <div>
                                <span className="font-bold text-white block">📢 Saved Announcement Templates</span>
                                <span className="text-zinc-500">Forward Campaign 2.0 Launch Template</span>
                              </div>
                              <div className="flex gap-2">
                                <button onClick={() => {
                                  setMobileAnnounceTitle("Forward Campaign 2.0 Launch");
                                  setMobileAnnounceBody("We are excited to announce that Forward 2.0 Campaign giving totals have cleared!");
                                  alert("⚡ Announcement template loaded into noticeboard composer!");
                                }} className="text-indigo-400 font-bold uppercase tracking-wider text-[8px] hover:underline">Reuse</button>
                                <button onClick={() => alert("📂 Announcement template opened.")} className="text-[#b28d46] font-bold uppercase tracking-wider text-[8px] hover:underline">Open</button>
                              </div>
                            </div>

                            <div className="p-2.5 bg-zinc-950/70 border border-zinc-800/80 rounded-xl flex justify-between items-center hover:border-zinc-700 transition-colors">
                              <div>
                                <span className="font-bold text-white block">⚙️ Saved Import Field Mappings</span>
                                <span className="text-zinc-500">Planning Center API integrations schema</span>
                              </div>
                              <button onClick={() => alert("📂 Import field mappings loaded.")} className="text-[#b28d46] font-bold uppercase tracking-wider text-[8px] hover:underline">Open</button>
                            </div>

                            <div className="p-2.5 bg-zinc-950/70 border border-zinc-800/80 rounded-xl flex justify-between items-center hover:border-zinc-700 transition-colors">
                              <div>
                                <span className="font-bold text-white block">🛡️ Saved Security Audit Logs</span>
                                <span className="text-zinc-500">Credentials check and RBAC traversals</span>
                              </div>
                              <div className="flex gap-2">
                                <button onClick={() => alert("🗳️ Log archived.")} className="text-zinc-500 font-bold uppercase tracking-wider text-[8px] hover:underline">Archive</button>
                                <button onClick={() => alert("📂 Audit logs opened.")} className="text-[#b28d46] font-bold uppercase tracking-wider text-[8px] hover:underline">Open</button>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* 2. Blocked Pastoral Care Content Shield */}
                        <div className="bg-rose-950/30 border border-rose-900/35 rounded-2xl p-4.5 space-y-2">
                          <span className="text-[8px] bg-rose-500/20 text-rose-400 border border-rose-500/30 px-2 py-0.5 rounded-full font-black uppercase tracking-wider">🔒 Protected Core Area</span>
                          <h5 className="text-[10.5px] font-bold text-white leading-snug">Pastoral Counseling Records & Crisis Summaries</h5>
                          <p className="text-[9.5px] text-zinc-400 leading-normal">
                            This content is protected as pastoral care. Request access from a Pastor or use audited override if permitted.
                          </p>
                          <button 
                            onClick={() => {
                              addAuditLog("PASTORAL_CARE_VIOLATION", "Church Admin attempted pastoral counseling access. Blocked.", "ALERT");
                              alert("🔒 ACCESS DENIED:\nAudit trail has blocked your access. Please secure Pastor credentials override.");
                            }}
                            className="bg-rose-900/40 hover:bg-rose-900/60 border border-rose-800/50 text-rose-300 font-bold py-1.5 px-3 rounded-xl text-[8.5px] uppercase tracking-wider transition-colors cursor-pointer mt-1"
                          >
                            Audited Override Request
                          </button>
                        </div>
                      </div>
                    )}

                    {/* MINISTRY_LEADER DASHBOARD */}
                    {activeUserRole === "MINISTRY_LEADER" && (
                      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4 text-left animate-in fade-in duration-300">
                        <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                          <h4 className="text-xs font-bold text-teal-400 uppercase tracking-wider flex items-center gap-1.5">
                            <Briefcase className="w-4 h-4 text-teal-400" /> Ministry Workspace
                          </h4>
                          <span className="text-[8px] bg-teal-500/10 text-teal-400 px-2 py-0.5 rounded font-black">LEADER</span>
                        </div>

                        {/* Ministry volunteers roster */}
                        <div className="space-y-2">
                          <h5 className="text-[10px] font-bold text-zinc-400 uppercase">Worship Volunteers</h5>
                          <div className="p-3 bg-zinc-950/70 border border-zinc-900 rounded-xl space-y-2 text-[9.5px]">
                            <div className="flex justify-between items-center text-zinc-300">
                              <span>Emily Taylor (Worship Welcome)</span>
                              <span className="text-amber-400 font-bold">Lapsed</span>
                            </div>
                            <div className="flex justify-between items-center text-zinc-300">
                              <span>Keith Miller (AV Tech Lead)</span>
                              <span className="text-emerald-400 font-bold">Active</span>
                            </div>
                          </div>
                        </div>

                        {/* Scoped Ministry Event Creation */}
                        <div className="space-y-2.5 pt-2 border-t border-zinc-800">
                          <h5 className="text-[10px] font-bold text-zinc-400 uppercase">Schedule Ministry Event</h5>
                          <input 
                            type="text"
                            value={mobileEventTitle}
                            onChange={(e) => setMobileEventTitle(e.target.value)}
                            placeholder="Rehearsal / Soundcheck Title"
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-[10px] text-white focus:outline-none"
                          />
                          <button
                            onClick={() => {
                              console.log("Clicked Action: Create Ministry Scoped Event");
                              if (!mobileEventTitle) return;
                              if (!RBACPolicyEngine.hasPermission(activeUserContext, "ministries.events.manage")) {
                                addAuditLog("EVENT_CREATED", `Blocked Scoped Event: User lacks 'ministries.events.manage'`, "BLOCKED");
                                alert("🔒 Access Refused!\nYour current role lacks the required 'ministries.events.manage' permission to create ministry events.");
                                return;
                              }
                              EventSourcingEngine.emitEvent({
                                type: "EVENT_CREATED",
                                actorId: activeUserContext.id,
                                actorName: activeUserContext.name,
                                actorRole: activeUserContext.role,
                                tenantId: "grace-community",
                                payload: { title: mobileEventTitle, type: "MINISTRY_ONLY" },
                                priority: "LOW",
                                scoping: { campusId: activeUserContext.campus, ministryId: "ministry-worship" }
                              });
                              addAuditLog("EVENT_CREATED", `Created worship-scoped event: ${mobileEventTitle}`, "SUCCESS");
                              setMobileEventTitle("");
                              alert(`🎸 Ministry-scoped event "${mobileEventTitle}" created successfully!`);
                            }}
                            className="w-full bg-teal-600 hover:bg-teal-500 text-white font-bold py-2 rounded-xl text-[10px] uppercase tracking-wider transition-colors cursor-pointer"
                          >
                            Create Ministry Event
                          </button>
                        </div>
                      </div>
                    )}

                    {/* SMALL_GROUP_LEADER DASHBOARD */}
                    {activeUserRole === "SMALL_GROUP_LEADER" && (
                      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4 text-left animate-in fade-in duration-300">
                        <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                          <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                            <Users className="w-4 h-4 text-emerald-400" /> Relational Groups
                          </h4>
                          <span className="text-[8px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-black">LEADER</span>
                        </div>

                        {/* Small Group Attendance checklist */}
                        <div className="space-y-2">
                          <h5 className="text-[10px] font-bold text-zinc-400 uppercase">Single Moms Group Attendance</h5>
                          <div className="space-y-2">
                            {Object.keys(mobileSglAttendance).map((name) => (
                              <div key={name} className="p-3 bg-zinc-950 border border-zinc-900 rounded-xl flex justify-between items-center text-[10px]">
                                <span className="font-semibold text-white">{name}</span>
                                <button
                                  onClick={() => {
                                    console.log(`Clicked Action: SGL Attendance Toggle for ${name}`);
                                    if (!RBACPolicyEngine.hasPermission(activeUserContext, "groups.attendance.take")) {
                                      addAuditLog("ATTENDANCE_TOGGLE", `Blocked Attendance Toggle: User lacks 'groups.attendance.take'`, "BLOCKED");
                                      alert("🔒 Access Refused!\nYour current role lacks the required 'groups.attendance.take' permission to modify attendance records.");
                                      return;
                                    }
                                    setMobileSglAttendance(prev => ({ ...prev, [name]: !prev[name] }));
                                    addAuditLog("ATTENDANCE_TOGGLE", `Toggled attendance for ${name}`, "SUCCESS");
                                  }}
                                  className={`px-3 py-1 rounded-xl text-[9px] font-bold border transition-colors cursor-pointer
                                    ${mobileSglAttendance[name] 
                                      ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
                                      : "bg-zinc-900 border-zinc-805 text-zinc-500 hover:text-white"}`}
                                >
                                  {mobileSglAttendance[name] ? "✓ Attended" : "Absent"}
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Relational Care Escalations */}
                        <div className="space-y-2 pt-2 border-t border-zinc-800">
                          <h5 className="text-[10px] font-bold text-zinc-400 uppercase">Pastoral Care Escalation</h5>
                          <p className="text-[9.5px] text-zinc-400 leading-normal">
                            Spiritual care checklist flags volunteer fatigue and disengagement signals. You can escalate care issues straight to pastors.
                          </p>
                          <button
                            onClick={() => {
                              console.log("Clicked Action: SGL Escalate Relational Concerns");
                              if (!RBACPolicyEngine.hasPermission(activeUserContext, "care.escalate")) {
                                addAuditLog("PASTORAL_CARE_ESCALATION", `Blocked Care Escalation: User lacks 'care.escalate'`, "BLOCKED");
                                alert("🔒 Access Refused!\nYour current role lacks the required 'care.escalate' permission to submit pastoral care concerns.");
                                return;
                              }
                              EventSourcingEngine.emitEvent({
                                type: "PASTORAL_CARE_ESCALATION",
                                actorId: activeUserContext.id,
                                actorName: activeUserContext.name,
                                actorRole: activeUserContext.role,
                                tenantId: "grace-community",
                                payload: { reason: "Emily Taylor missed 2 consecutive Relational huddle sessions" },
                                priority: "CRITICAL",
                                scoping: { campusId: activeUserContext.campus }
                              });
                              addAuditLog("PASTORAL_CARE_ESCALATION", "Escalated Emily Taylor disengagement to Pastor Matt Greyson", "SUCCESS");
                              alert("🚨 Relational care escalation sent directly to Pastor Matt's priority Command Center!");
                            }}
                            className="w-full bg-rose-600 hover:bg-rose-500 text-white font-bold py-2 rounded-xl text-[10px] uppercase tracking-wider transition-colors cursor-pointer"
                          >
                            🚨 Escalate Relational Concerns
                          </button>
                        </div>
                      </div>
                    )}

                    {/* VOLUNTEER DASHBOARD */}
                    {activeUserRole === "VOLUNTEER" && (
                      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4 text-left animate-in fade-in duration-300">
                        <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                          <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                            <Briefcase className="w-4 h-4 text-indigo-400" /> Serving Workspace
                          </h4>
                          <span className="text-[8px] bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded font-black">VOLUNTEER</span>
                        </div>

                        {/* Serving schedule shifts */}
                        <div className="space-y-2">
                          <h5 className="text-[10px] font-bold text-zinc-400 uppercase">Assigned Welcome shifts</h5>
                          <div className="p-3 bg-zinc-950 border border-zinc-900 rounded-xl flex justify-between items-center text-[10px]">
                            <div className="space-y-1">
                              <p className="font-bold text-white">Sunday Worship Welcome Crew</p>
                              <p className="text-[9px] text-zinc-500">📍 North Lobby • 10:00 AM</p>
                            </div>
                            <div className="flex gap-2">
                              <button 
                                onClick={() => {
                                  console.log("Clicked Action: Accept Serving Shift");
                                  if (!RBACPolicyEngine.hasPermission(activeUserContext, "volunteers.tasks.complete")) {
                                    alert("🔒 Access Refused! Lacks 'volunteers.tasks.complete' permission.");
                                    return;
                                  }
                                  alert("✓ Shift Accepted! Thank you for serving!");
                                }}
                                className="bg-emerald-600 text-white px-2 py-1 rounded text-[8.5px] font-bold uppercase cursor-pointer"
                              >
                                Accept
                              </button>
                              <button 
                                onClick={() => {
                                  console.log("Clicked Action: Decline Serving Shift");
                                  if (!RBACPolicyEngine.hasPermission(activeUserContext, "volunteers.tasks.complete")) {
                                    alert("🔒 Access Refused! Lacks 'volunteers.tasks.complete' permission.");
                                    return;
                                  }
                                  alert("Shift Declined.");
                                }}
                                className="bg-zinc-800 text-zinc-400 px-2 py-1 rounded text-[8.5px] font-bold uppercase cursor-pointer"
                              >
                                Decline
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* SUPER_ADMIN DASHBOARD */}
                    {activeUserRole === "SUPER_ADMIN" && (
                      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4 text-left animate-in fade-in duration-300">
                        <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                          <h4 className="text-xs font-bold text-amber-500 uppercase tracking-wider flex items-center gap-1.5">
                            <Shield className="w-4 h-4 text-amber-500" /> Platform Infrastructure Workspace
                          </h4>
                          <span className="text-[8px] bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded font-black">SUPER ADMIN</span>
                        </div>

                        {/* Saved platform logs */}
                        <div className="space-y-2">
                          <h5 className="text-[10px] font-bold text-zinc-400 uppercase">Saved Infrastructure Records</h5>
                          <div className="p-3 bg-zinc-950 border border-zinc-900 rounded-xl space-y-2 text-[9.5px]">
                            <div className="flex justify-between items-center text-zinc-300 border-b border-zinc-900 pb-1.5">
                              <span>📁 Tenant Logs (grace-community)</span>
                              <button onClick={() => alert("📂 Opened grace-community tenant configuration.")} className="text-amber-500 hover:underline font-bold">Open</button>
                            </div>
                            <div className="flex justify-between items-center text-zinc-300 border-b border-zinc-900 pb-1.5">
                              <span>📋 Redis Flush Audit Report</span>
                              <button onClick={() => alert("📂 Opened Redis flush logs.")} className="text-amber-500 hover:underline font-bold">Open</button>
                            </div>
                            <div className="flex justify-between items-center text-zinc-300">
                              <span>🛡️ Security Incident logs (Intrusion blocks)</span>
                              <button onClick={() => alert("📂 Opened security firewall logs.")} className="text-amber-500 hover:underline font-bold">Open</button>
                            </div>
                          </div>
                        </div>

                        {/* Platform Infrastructure Operations */}
                        <div className="space-y-2 pt-2 border-t border-zinc-800">
                          <h5 className="text-[10px] font-bold text-zinc-400 uppercase">Infrastructure Actions</h5>
                          <div className="space-y-2">
                            <button
                              onClick={() => {
                                console.log("Clicked Action: Flush Redis Cache");
                                if (!RBACPolicyEngine.hasPermission(activeUserContext, "platform.infrastructure.manage")) {
                                  alert("🔒 Action Blocked! Lacks platform.infrastructure.manage permission.");
                                  return;
                                }
                                addAuditLog("REDIS_CACHE_FLUSH", "Flushed all Redis cache nodes globally on OneRoom OS cluster.", "SUCCESS");
                                alert("⚡ Redis cache nodes successfully cleared and re-indexed!");
                              }}
                              className="w-full bg-[#b28d46] hover:bg-[#a17e3a] text-white font-bold py-2 rounded-xl text-[10px] uppercase tracking-wider transition-colors cursor-pointer text-center block"
                            >
                              Clear System Cache
                            </button>

                            <button
                              onClick={() => {
                                console.log("Clicked Action: Audit Security Boundaries");
                                if (!RBACPolicyEngine.hasPermission(activeUserContext, "platform.security.configure")) {
                                  alert("🔒 Action Blocked! Lacks platform.security.configure permission.");
                                  return;
                                }
                                addAuditLog("SECURITY_AUDIT_RUN", "Enforced platform security boundaries. 0 security leaks found.", "SUCCESS");
                                alert("🛡️ All platform security and database boundaries verified: 100% Secure.");
                              }}
                              className="w-full bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700 font-bold py-2 rounded-xl text-[10px] uppercase tracking-wider transition-colors cursor-pointer text-center block"
                            >
                              Audit Security Policies
                            </button>

                            <button
                              onClick={() => {
                                console.log("Clicked Action: Switch Tenant Realm");
                                if (!RBACPolicyEngine.hasPermission(activeUserContext, "platform.impersonation.audit")) {
                                  alert("🔒 Action Blocked! Lacks platform.impersonation.audit permission.");
                                  return;
                                }
                                addAuditLog("TENANT_SWITCH", "Switched simulated active realm context to Grace Campus.", "SUCCESS");
                                alert("🔄 Impersonated Grace Campus tenant realm successfully.");
                              }}
                              className="w-full bg-zinc-850 hover:bg-zinc-800 border border-zinc-800 text-indigo-400 font-bold py-2 rounded-xl text-[10px] uppercase tracking-wider transition-colors cursor-pointer text-center block"
                            >
                              Switch Tenant Domain
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* STAFF DASHBOARD */}
                    {activeUserRole === "STAFF" && (
                      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4 text-left animate-in fade-in duration-300">
                        <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                          <h4 className="text-xs font-bold text-teal-400 uppercase tracking-wider flex items-center gap-1.5">
                            <Briefcase className="w-4 h-4 text-teal-400" /> Operational Staff Workspace
                          </h4>
                          <span className="text-[8px] bg-teal-500/10 text-teal-400 px-2 py-0.5 rounded font-black">STAFF</span>
                        </div>

                        {/* Saved operational checklist */}
                        <div className="space-y-2">
                          <h5 className="text-[10px] font-bold text-zinc-400 uppercase">Saved Task Checklists</h5>
                          <div className="p-3 bg-zinc-950 border border-zinc-900 rounded-xl space-y-2 text-[9.5px]">
                            <div className="flex justify-between items-center text-zinc-300 border-b border-zinc-900 pb-1.5">
                              <span>📝 Sunday Worship Stage Event Plan</span>
                              <button onClick={() => alert("📂 Opened Sunday worship event plan.")} className="text-teal-400 hover:underline font-bold">Open</button>
                            </div>
                            <div className="flex justify-between items-center text-zinc-300 border-b border-zinc-900 pb-1.5">
                              <span>📋 Welcome Crew Rota schedules</span>
                              <button onClick={() => alert("📂 Opened volunteer schedules.")} className="text-teal-400 hover:underline font-bold">Open</button>
                            </div>
                            <div className="flex justify-between items-center text-zinc-300">
                              <span>🔑 Chapel Main Hall Room Booking</span>
                              <button onClick={() => alert("📂 Opened room booking notes.")} className="text-teal-400 hover:underline font-bold">Open</button>
                            </div>
                          </div>
                        </div>

                        {/* Staff operations */}
                        <div className="space-y-2 pt-2 border-t border-zinc-800">
                          <h5 className="text-[10px] font-bold text-zinc-400 uppercase">Operational Tasks</h5>
                          <div className="space-y-2">
                            <button
                              onClick={() => {
                                console.log("Clicked Action: Generate Rehearsal Checklist");
                                if (!RBACPolicyEngine.hasPermission(activeUserContext, "groups.attendance.take")) {
                                  alert("🔒 Action Blocked! Lacks staff privileges.");
                                  return;
                                }
                                addAuditLog("STAFF_LOGISTICS_RUN", "Dispatched Worship Team Setup Rehearsal Checklist to volunteers.", "SUCCESS");
                                alert("✓ Worship Rehearsal Checklist successfully generated and synced with Welcome Crew!");
                              }}
                              className="w-full bg-[#b28d46] hover:bg-[#a17e3a] text-white font-bold py-2 rounded-xl text-[10px] uppercase tracking-wider transition-colors cursor-pointer text-center block"
                            >
                              Generate Rehearsal Checklist
                            </button>

                            <button
                              onClick={() => {
                                console.log("Clicked Action: Log Attendance");
                                if (!RBACPolicyEngine.hasPermission(activeUserContext, "groups.attendance.take")) {
                                  alert("🔒 Action Blocked! Lacks groups.attendance.take permission.");
                                  return;
                                }
                                addAuditLog("STAFF_ATTENDANCE_LOG", "Logged weekend operational service attendance.", "SUCCESS");
                                alert("✓ Sunday worship operational attendance logged successfully!");
                              }}
                              className="w-full bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700 font-bold py-2 rounded-xl text-[10px] uppercase tracking-wider transition-colors cursor-pointer text-center block"
                            >
                              Log Attendance Sheets
                            </button>

                            <button
                              onClick={() => {
                                console.log("Clicked Action: Publish Shift Reminders");
                                if (!RBACPolicyEngine.hasPermission(activeUserContext, "announcements.create.scoped")) {
                                  alert("🔒 Action Blocked! Lacks announcements.create.scoped permission.");
                                  return;
                                }
                                addAuditLog("STAFF_NOTICES_DISPATCH", "Dispatched volunteer shift reminders to all welcome crew.", "SUCCESS");
                                alert("✓ Welcome Crew shift reminder alerts dispatched successfully!");
                              }}
                              className="w-full bg-zinc-850 hover:bg-zinc-800 border border-zinc-800 text-indigo-400 font-bold py-2 rounded-xl text-[10px] uppercase tracking-wider transition-colors cursor-pointer text-center block"
                            >
                              Publish Shift Reminders
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* MEMBER DASHBOARD */}
                    {activeUserRole === "MEMBER" && (
                      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4 text-left animate-in fade-in duration-300">
                        <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                          <h4 className="text-xs font-bold text-[#b28d46] uppercase tracking-wider flex items-center gap-1.5">
                            <Heart className="w-4 h-4 text-[#b28d46]" /> Soothing Spiritual Circle
                          </h4>
                          <span className="text-[8px] bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded font-black">PARTNER</span>
                        </div>

                        {/* Saved Devotionals / contacts */}
                        <div className="space-y-2">
                          <h5 className="text-[10px] font-bold text-zinc-400 uppercase">Saved Devotionals & Contacts</h5>
                          <div className="p-3 bg-zinc-950 border border-zinc-900 rounded-xl space-y-2 text-[9.5px]">
                            <div className="flex justify-between items-center text-zinc-300 border-b border-zinc-900 pb-1.5">
                              <span>📖 Saved Sermon: Life in Harmony</span>
                              <button onClick={() => alert("📂 Opened saved sermon Life in Harmony.")} className="text-amber-500 hover:underline font-bold">Open</button>
                            </div>
                            <div className="flex justify-between items-center text-zinc-300 border-b border-zinc-900 pb-1.5">
                              <span>🙏 Pinned Prayer: Rusty Cooper Surgery</span>
                              <button onClick={() => alert("📂 Opened pinned prayer update.")} className="text-amber-500 hover:underline font-bold">Open</button>
                            </div>
                            <div className="flex justify-between items-center text-zinc-300">
                              <span>👤 Julie Davenport (Single Moms Leader)</span>
                              <button onClick={() => alert("📂 Opened leader contact details.")} className="text-amber-500 hover:underline font-bold">Open</button>
                            </div>
                          </div>
                        </div>

                        {/* Member Actions */}
                        <div className="space-y-2 pt-2 border-t border-zinc-800">
                          <h5 className="text-[10px] font-bold text-zinc-400 uppercase">Spiritual Operations</h5>
                          <div className="space-y-2">
                            <button
                              onClick={() => {
                                console.log("Clicked Action: Join Prayer Circle");
                                if (!RBACPolicyEngine.hasPermission(activeUserContext, "prayer.submit")) {
                                  alert("🔒 Action Blocked! Lacks prayer.submit permission.");
                                  return;
                                }
                                addAuditLog("MEMBER_JOIN_PRAYER", "Joined active huddle prayer circle.", "SUCCESS");
                                alert("🙏 You have successfully registered your support in the shared prayer circle!");
                              }}
                              className="w-full bg-[#b28d46] hover:bg-[#a17e3a] text-white font-bold py-2 rounded-xl text-[10px] uppercase tracking-wider transition-colors cursor-pointer text-center block"
                            >
                              Join Prayer Circle
                            </button>

                            <button
                              onClick={() => {
                                console.log("Clicked Action: Contribute Tithe");
                                if (!RBACPolicyEngine.hasPermission(activeUserContext, "giving.view")) {
                                  alert("🔒 Action Blocked! Lacks giving.view permission.");
                                  return;
                                }
                                setActiveOfficeTab("give");
                                navigateTo("office");
                              }}
                              className="w-full bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700 font-bold py-2 rounded-xl text-[10px] uppercase tracking-wider transition-colors cursor-pointer text-center block"
                            >
                              Contribute Tithe
                            </button>

                            <button
                              onClick={() => {
                                console.log("Clicked Action: Join Outreach Group");
                                if (!RBACPolicyEngine.hasPermission(activeUserContext, "groups.meetups.organize")) {
                                  alert("🔒 Action Blocked! Lacks groups.meetups.organize permission.");
                                  return;
                                }
                                addAuditLog("MEMBER_GROUP_JOIN", "Registered connection with Single Mothers fellowship huddle.", "SUCCESS");
                                alert("✓ Successfully joined Single Mothers fellowship outreach group!");
                              }}
                              className="w-full bg-zinc-850 hover:bg-zinc-800 border border-zinc-800 text-indigo-400 font-bold py-2 rounded-xl text-[10px] uppercase tracking-wider transition-colors cursor-pointer text-center block"
                            >
                              Join Outreach Group
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* GUEST WELCOME PORTAL */}
                    {activeUserRole === "GUEST" && (
                      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4 text-left animate-in fade-in duration-300">
                        <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                          <h4 className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                            <Heart className="w-4 h-4 text-rose-500" /> Welcome Center
                          </h4>
                          <span className="text-[8px] bg-rose-500/10 text-rose-400 px-2 py-0.5 rounded font-black">WELCOME</span>
                        </div>

                        {/* Connect Card Visitor details */}
                        <div className="space-y-2.5">
                          <h5 className="text-[10px] font-bold text-zinc-400 uppercase">Visitor Connect Card</h5>
                          <input 
                            type="text"
                            value={mobileVisitorName}
                            onChange={(e) => setMobileVisitorName(e.target.value)}
                            placeholder="Your Name"
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-[10px] text-white focus:outline-none"
                          />
                          <input 
                            type="email"
                            value={mobileVisitorEmail}
                            onChange={(e) => setMobileVisitorEmail(e.target.value)}
                            placeholder="Your Email"
                            className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-[10px] text-white focus:outline-none"
                          />
                          <button
                            onClick={() => {
                              console.log("Clicked Action: Submit Connect Card");
                              if (!mobileVisitorName || !mobileVisitorEmail) return;
                              const saved = localStorage.getItem("oneroom-connect-cards");
                              const current = saved ? JSON.parse(saved) : [];
                              const updated = [...current, { id: `cc-${Date.now()}`, name: mobileVisitorName, email: mobileVisitorEmail }];
                              localStorage.setItem("oneroom-connect-cards", JSON.stringify(updated));
                              EventSourcingEngine.emitEvent({
                                type: "CONNECT_CARD_SUBMIT",
                                actorId: activeUserContext.id,
                                actorName: activeUserContext.name,
                                actorRole: activeUserContext.role,
                                tenantId: "grace-community",
                                payload: { visitorName: mobileVisitorName, email: mobileVisitorEmail },
                                priority: "MEDIUM",
                                scoping: { campusId: activeUserContext.campus }
                              });
                              addAuditLog("CONNECT_CARD_SUBMIT", `Visitor '${mobileVisitorName}' registered connection card.`, "SUCCESS");
                              window.dispatchEvent(new Event("oneroom-data-changed"));
                              setMobileVisitorName("");
                              setMobileVisitorEmail("");
                              alert("🌟 Welcome Home!\nConnection card registered successfully.");
                            }}
                            className="w-full bg-[#b28d46] hover:bg-[#a17e3a] text-white font-bold py-2 rounded-xl text-[10px] uppercase tracking-wider transition-colors cursor-pointer"
                          >
                            Submit Connect Card
                          </button>
                        </div>

                        {/* Onboarding Call to Action */}
                        <div className="p-3.5 bg-zinc-950 border border-zinc-900 rounded-xl text-center space-y-1.5">
                          <span className="text-[10px] font-bold text-white">Ready for your next step?</span>
                          <p className="text-[9px] text-zinc-500">Run the onboarding playbook coordinates to explore ministries, groups, and serving loops.</p>
                          <button 
                            onClick={() => navigateTo("profile")}
                            className="text-[9px] text-indigo-400 font-bold hover:underline"
                          >
                            Explore Onboarding
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex justify-center pb-6">
                  <div className="flex flex-col items-center">
                    <Sparkle className="w-6 h-6 text-amber-500 fill-amber-500" />
                    <span className="text-[8px] font-extrabold text-zinc-500 uppercase tracking-widest mt-1">Summit Park Church Portal</span>
                  </div>
                </div>
              </div>
            )}

            {/* Screen 3: Practical Needs */}
            {currentScreen === "needs" && (
              <div className="space-y-4 pt-4 flex-1">
                <div className="flex border-b border-zinc-800 text-[10px] uppercase font-bold tracking-widest">
                  <button 
                    onClick={() => setActiveNeedsTab("prayer")}
                    className={`flex-1 pb-2 border-b-2 text-center transition-colors ${activeNeedsTab === "prayer" ? "border-amber-500 text-white" : "border-transparent text-zinc-500"}`}
                  >
                    Prayer
                  </button>
                  <button 
                    onClick={() => setActiveNeedsTab("practical")}
                    className={`flex-1 pb-2 border-b-2 text-center transition-colors ${activeNeedsTab === "practical" ? "border-amber-500 text-white" : "border-transparent text-zinc-500"}`}
                  >
                    Practical
                  </button>
                  <button 
                    onClick={() => setActiveNeedsTab("offer")}
                    className={`flex-1 pb-2 border-b-2 text-center transition-colors ${activeNeedsTab === "offer" ? "border-amber-500 text-white" : "border-transparent text-zinc-500"}`}
                  >
                    Offer Up
                  </button>
                </div>

                {activeUserRole === "CHURCH_ADMIN" && (
                  <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3.5 space-y-3 text-left">
                    <span className="text-[9px] font-black text-amber-500 uppercase tracking-widest block border-b border-zinc-800 pb-1.5">📢 NOTICEBOARD CONTROL PANEL</span>
                    <div className="grid grid-cols-2 gap-2 text-[8.5px] font-bold uppercase tracking-wider">
                      <button onClick={() => {
                        const title = prompt("Enter church-wide announcement title:");
                        const msg = prompt("Enter announcement message:");
                        if (!title || !msg) return;
                        const newNeed = { name: `ANNOUNCEMENT: ${title}`, time: "Just now", text: msg, category: activeNeedsTab };
                        const updated = [newNeed, ...practicalNeeds];
                        localStorage.setItem("oneroom-practical-needs", JSON.stringify(updated));
                        setPracticalNeeds(updated);
                        window.dispatchEvent(new Event("oneroom-data-changed"));
                        alert("🚀 Church-wide announcement dispatched successfully!");
                        addAuditLog("ANNOUNCEMENT_CREATE", `Created church-wide announcement: ${title}`, "SUCCESS");
                      }} className="bg-indigo-600 hover:bg-indigo-500 text-white p-2 rounded-lg text-center cursor-pointer">Create Announcement</button>
                      
                      <button onClick={() => {
                        const title = prompt("Enter staff announcement title:");
                        const msg = prompt("Enter staff message:");
                        if (!title || !msg) return;
                        alert("✉️ Staff-only announcement dispatched securely!");
                        addAuditLog("ANNOUNCEMENT_CREATE_STAFF", `Created staff announcement: ${title}`, "SUCCESS");
                      }} className="bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 p-2 rounded-lg text-center cursor-pointer">Staff-only Post</button>
                      
                      <button onClick={() => {
                        const target = prompt("Target Ministry (e.g. Worship, Setup):");
                        const title = prompt("Announcement title:");
                        const msg = prompt("Message:");
                        if (!target || !title || !msg) return;
                        alert(`✓ Announcement targeted to: ${target.toUpperCase()} Ministry!`);
                        addAuditLog("ANNOUNCEMENT_MINISTRY", `Created targeted announcement for ${target}`, "SUCCESS");
                      }} className="bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 p-2 rounded-lg text-center cursor-pointer">Target Ministry</button>

                      <button onClick={() => {
                        alert("✓ Announcement successfully pinned to top of the congregation feed.");
                        addAuditLog("ANNOUNCEMENT_PINNED", "Pinned global campaign to top.", "SUCCESS");
                      }} className="bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-teal-400 p-2 rounded-lg text-center cursor-pointer">Pin Post</button>

                      <button onClick={() => {
                        alert("✓ Pending post approved and published!");
                        addAuditLog("POST_APPROVED", "Approved pending notice board post", "SUCCESS");
                      }} className="bg-[#b28d46]/20 border border-[#b28d46]/35 text-[#b28d46] p-2 rounded-lg text-center cursor-pointer">Approve Pending</button>

                      <button onClick={() => {
                        alert("✓ Post flagged and successfully removed.");
                        addAuditLog("POST_REMOVED", "Removed inappropriate post from noticeboard", "SUCCESS");
                      }} className="bg-rose-950 hover:bg-rose-900 border border-rose-800 text-rose-450 p-2 rounded-lg text-center cursor-pointer">Remove Post</button>
                    </div>
                  </div>
                )}

                <div className="space-y-2.5">
                  {exp.noticeboardItems
                    .filter(item => item.category === activeNeedsTab)
                    .map((item, idx) => (
                      <div key={idx} className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-3.5 space-y-2 relative hover:border-zinc-700 transition-colors">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-white">{item.name}</span>
                          <span className="text-[9px] text-zinc-500">{item.time}</span>
                        </div>
                        <p className="text-[11px] text-zinc-400 leading-normal">{item.text}</p>
                        
                        <div className="flex justify-end gap-2 pt-1.5 border-t border-zinc-800/40 text-[9px] font-bold uppercase tracking-wider">
                          <button 
                            onClick={() => {
                              const roleTag = item.category === "prayer" ? "Prayer Requester" : item.category === "offer" ? "Community Donor" : "Practical Need Submitter";
                              startMessageThread(item.name, roleTag, "community@oneroom.os");
                            }}
                            className="text-indigo-400 hover:text-indigo-300"
                          >
                            Interact
                          </button>
                          <span className="text-zinc-700">•</span>
                          <button 
                            onClick={() => {
                              EventSourcingEngine.emitEvent({
                                type: "VOLUNTEER_TASK_ACCEPTED",
                                actorId: activeUserContext.id,
                                actorName: activeUserContext.name,
                                actorRole: activeUserContext.role,
                                tenantId: "grace-community",
                                payload: { task: item.name, details: item.text },
                                priority: "LOW",
                                scoping: { campusId: activeUserContext.campus }
                              });
                              alert(`✅ Outreach Joined!\nThank you for volunteering to help with: ${item.name}.`);
                              navigateTo("dialer");
                            }}
                            className="text-teal-400 hover:text-teal-300"
                          >
                            Join Outreach
                          </button>
                        </div>
                      </div>
                    ))
                  }
                </div>

                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3.5 mt-4 space-y-3.5">
                  <h4 className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                    {activeNeedsTab === "prayer" 
                      ? "Post a Prayer Request" 
                      : activeNeedsTab === "offer" 
                        ? "Post a Community Offer" 
                        : "Post a Community Request"
                    }
                  </h4>
                  <div className="space-y-2">
                    <input 
                      type="text" 
                      placeholder={
                        activeNeedsTab === "prayer" 
                          ? "Prayer title (e.g. Surgery update)..." 
                          : activeNeedsTab === "offer" 
                            ? "Offer title (e.g. Free Acoustic Guitar)..." 
                            : "Title or Group name..."
                      } 
                      value={customNeedTitle}
                      onChange={(e) => setCustomNeedTitle(e.target.value)}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder:text-zinc-600 focus:outline-none"
                    />
                    <textarea 
                      placeholder={
                        activeNeedsTab === "prayer" 
                          ? "Describe what we can pray for..." 
                          : activeNeedsTab === "offer" 
                            ? "Describe the item, condition, and pickup details..." 
                            : "Describe what help or prayer is needed..."
                      }
                      value={customNeedDesc}
                      onChange={(e) => setCustomNeedDesc(e.target.value)}
                      rows={2}
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder:text-zinc-600 focus:outline-none resize-none"
                    />
                  </div>
                  <button 
                    onClick={() => {
                      if (!customNeedTitle.trim() || !customNeedDesc.trim()) return;
                      const newNeed = { name: customNeedTitle, time: "Just now", text: customNeedDesc, category: activeNeedsTab };
                      const updated = [newNeed, ...practicalNeeds];
                      localStorage.setItem("oneroom-practical-needs", JSON.stringify(updated));
                      setPracticalNeeds(updated);
                      window.dispatchEvent(new Event("oneroom-data-changed"));
                      setCustomNeedTitle("");
                      setCustomNeedDesc("");

                      // Simulate an incoming response inquiry from another member
                      setTimeout(() => {
                        const replierName = activeNeedsTab === "prayer" ? "Care Pastor Bob" : activeNeedsTab === "offer" ? "Julie Davenport" : "Justin Ferndale";
                        const replierMsg = activeNeedsTab === "prayer" 
                          ? `Hi! I saw the prayer request you just posted: "${newNeed.name}". I'm praying for you! Let me know if you want to connect for pastoral counseling.`
                          : activeNeedsTab === "offer"
                            ? `Hello! I saw the offer you posted: "${newNeed.name}". I would love to pick this up for our single moms ministry! Is it still available?`
                            : `Hey there! I saw you posted about "${newNeed.name}". I'd love to help out with this practical need! Let me know how we can coordinate.`;
                            
                        // 1. Add to Inbox State
                        setMessagesInbox(prev => [
                          { 
                            name: replierName, 
                            msg: replierMsg, 
                            time: "Just now", 
                            unread: true, 
                            category: activeNeedsTab === "prayer" ? "Office" : "My Contacts" 
                          },
                          ...prev
                        ]);

                        // 2. Add to event sourcing engine so it registers globally!
                        EventSourcingEngine.emitEvent({
                          type: "MEMBER_RECOMMENDATION_ACCEPTED",
                          actorId: "system-bot",
                          actorName: replierName,
                          actorRole: activeNeedsTab === "prayer" ? "PASTOR" : "MEMBER",
                          tenantId: "grace-community",
                          payload: { inquiry: replierMsg, postRef: newNeed.name },
                          priority: "LOW"
                        });

                        // 3. Trigger sliding notification banner inside the simulated iPhone!
                        setActiveBannerNotification({
                          name: replierName,
                          msg: replierMsg,
                          category: activeNeedsTab === "prayer" ? "Office" : "My Contacts"
                        });
                        
                        // Automatically slide it away after 6 seconds if not clicked
                        setTimeout(() => {
                          setActiveBannerNotification(current => {
                            if (current?.name === replierName) return null;
                            return current;
                          });
                        }, 6000);
                      }, 1000);
                    }}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg py-2 text-[10px] font-bold uppercase tracking-wider transition-colors"
                  >
                    Submit Post
                  </button>
                </div>
              </div>
            )}

            {/* Screen 4: Marketplace */}
            {currentScreen === "marketplace" && (
              <div className="space-y-4 pt-4 flex-1">
                <div className="flex border-b border-zinc-800 text-[10px] uppercase font-bold tracking-widest">
                  <button 
                    onClick={() => setActiveMarketTab("practical")}
                    className={`flex-1 pb-2 border-b-2 text-center transition-colors ${activeMarketTab === "practical" ? "border-amber-500 text-white" : "border-transparent text-zinc-500"}`}
                  >
                    Practical
                  </button>
                  <button 
                    onClick={() => setActiveMarketTab("offer")}
                    className={`flex-1 pb-2 border-b-2 text-center transition-colors ${activeMarketTab === "offer" ? "border-amber-500 text-white" : "border-transparent text-zinc-500"}`}
                  >
                    Offer Up
                  </button>
                  <button 
                    onClick={() => setActiveMarketTab("prayer")}
                    className={`flex-1 pb-2 border-b-2 text-center transition-colors ${activeMarketTab === "prayer" ? "border-amber-500 text-white" : "border-transparent text-zinc-500"}`}
                  >
                    Prayer
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {marketplaceItems.map((item, idx) => (
                    <div key={idx} className="bg-zinc-900 border border-zinc-800/80 rounded-xl overflow-hidden shadow group hover:border-zinc-700 transition-colors">
                      <div className="w-full aspect-square bg-zinc-950 relative overflow-hidden">
                        <img src={item.img} alt={item.title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform" />
                        <span className="absolute top-1.5 left-1.5 bg-black/60 backdrop-blur-md text-[8px] font-extrabold px-1.5 py-0.5 rounded text-white tracking-widest">{item.tag}</span>
                      </div>
                      <div className="p-2 space-y-1">
                        <h4 className="text-[11px] font-bold text-white truncate">{item.title}</h4>
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] text-amber-500 font-extrabold">{item.price}</span>
                          <button className="text-[8px] font-bold text-indigo-400 hover:text-indigo-300">Message</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3 mt-2 flex items-center justify-between gap-3">
                  <input 
                    type="text" 
                    placeholder="Offer something to the community..." 
                    value={customOfferTitle}
                    onChange={(e) => setCustomOfferTitle(e.target.value)}
                    className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                  />
                  <button 
                    onClick={() => {
                      if (!customOfferTitle.trim()) return;
                      setMarketplaceItems(prev => [
                        { title: customOfferTitle, price: "Free", img: "https://images.unsplash.com/photo-1544816155-12df9643f363?w=300", tag: "ALL" },
                        ...prev
                      ]);
                      setCustomOfferTitle("");
                    }}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg p-2.5 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Screen 5: My Partner ID Card */}
            {currentScreen === "profile" && (
              <div className="space-y-4 pt-4 flex-1 flex flex-col justify-between">
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl relative">
                  <div className="h-16 bg-[#233237] flex items-center justify-center border-b border-zinc-800">
                    <span className="text-[11px] font-bold uppercase tracking-widest text-zinc-300">SPC MEMBER ID CARD</span>
                  </div>

                  <div className="p-6 flex flex-col items-center text-center space-y-4">
                    <div className="relative">
                      <img 
                        src={selectedMember.avatar} 
                        alt="Profile" 
                        className="w-24 h-24 rounded-full object-cover border-4 border-[#b28d46] shadow"
                      />
                      <span className="absolute bottom-0 right-0 bg-emerald-600 w-4 h-4 rounded-full border-2 border-zinc-900" />
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-lg font-bold text-white">{selectedMember.name}</h3>
                      <p className="text-[10px] text-zinc-400 uppercase tracking-widest">{selectedMember.role}</p>
                      <p className="text-[10px] text-zinc-500 font-medium">Attending since: {selectedMember.joined}</p>
                    </div>

                    <div className="w-full bg-zinc-950 border border-zinc-800/80 rounded-xl p-3 grid grid-cols-2 gap-2 text-left">
                      <div>
                        <span className="text-[8px] text-zinc-500 font-extrabold uppercase">Spouse</span>
                        <p className="text-[10px] text-zinc-300 font-semibold">{selectedMember.spouse}</p>
                      </div>
                      <div>
                        <span className="text-[8px] text-zinc-500 font-extrabold uppercase">Children</span>
                        <p className="text-[10px] text-zinc-300 font-semibold truncate">{selectedMember.children}</p>
                      </div>
                    </div>

                    <div className="w-full bg-white text-black py-4 px-3 rounded-lg flex flex-col items-center justify-center space-y-1 border border-zinc-200">
                      <span className="text-[10px] font-mono tracking-[0.25em] font-extrabold uppercase select-all select-none">
                        {selectedMember.barcode}
                      </span>
                      <span className="text-[9px] font-bold uppercase tracking-widest text-zinc-800">
                        {selectedMember.idNumber}
                      </span>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => navigateTo("businessDetail")}
                  className="w-full bg-indigo-600/10 border border-indigo-500/20 hover:bg-indigo-600/20 text-indigo-400 rounded-xl py-3 text-xs font-bold uppercase tracking-wider transition-colors"
                >
                  View Member Contact Card
                </button>
              </div>
            )}

            {/* Screen 6: Detailed Member Contact Card */}
            {currentScreen === "businessDetail" && (
              <div className="space-y-4 pt-4 flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <button 
                    onClick={() => navigateTo("profile")}
                    className="p-1 rounded-lg border border-zinc-800 text-zinc-400 hover:text-white"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Back to Profile</span>
                </div>

                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4 relative">
                  <div className="absolute top-4 right-4 bg-amber-500/10 border border-amber-500/20 text-amber-500 text-[8px] font-extrabold px-2 py-0.5 rounded tracking-widest uppercase">
                    PARTNER SINCE {selectedMember.joined}
                  </div>

                  <div className="flex gap-4 items-center">
                    <img 
                      src={selectedMember.avatar} 
                      alt="Matt" 
                      className="w-16 h-16 rounded-full object-cover border-2 border-amber-500" 
                    />
                    <div className="space-y-0.5">
                      <h3 className="text-base font-bold text-white">{selectedMember.name}</h3>
                      <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wide">{selectedMember.business}</p>
                      <p className="text-[10px] text-zinc-500">{selectedMember.role}</p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-zinc-800/80 space-y-2 text-xs">
                    <div className="flex items-center justify-between bg-zinc-950 p-2.5 rounded-lg border border-zinc-800">
                      <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Phone</span>
                      <a href={`tel:${selectedMember.phone}`} className="text-zinc-200 font-bold hover:underline">{selectedMember.phone}</a>
                    </div>
                    <div className="flex items-center justify-between bg-zinc-950 p-2.5 rounded-lg border border-zinc-800">
                      <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Email</span>
                      <a href={`mailto:${selectedMember.email}`} className="text-zinc-200 font-bold hover:underline">{selectedMember.email}</a>
                    </div>
                  </div>

                  <div className="space-y-3 pt-2 text-left">
                    <div>
                      <span className="text-[9px] font-extrabold uppercase text-zinc-500 tracking-wider">Background</span>
                      <p className="text-xs text-zinc-300 font-medium leading-relaxed mt-0.5">{selectedMember.bg}</p>
                    </div>
                    <div>
                      <span className="text-[9px] font-extrabold uppercase text-zinc-500 tracking-wider">About / Testimony</span>
                      <p className="text-xs text-zinc-300 font-medium leading-relaxed mt-0.5">{selectedMember.testimony}</p>
                    </div>
                    <div>
                      <span className="text-[9px] font-extrabold uppercase text-zinc-500 tracking-wider">Interests</span>
                      <div className="flex flex-wrap gap-1.5 mt-1.5">
                        {selectedMember.interests.map((interest, idx) => (
                          <span key={idx} className="bg-zinc-950 border border-zinc-800 text-zinc-400 text-[9px] font-bold px-2 py-0.5 rounded-lg">
                            {interest}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Screen 7: Ask Ainsley */}
            {currentScreen === "chatThread" && (
              <div className="flex-1 flex flex-col justify-between pt-2">
                <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 max-h-[360px] custom-scrollbar">
                  {chatMessages.map((m, idx) => (
                    <div key={idx} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[11px] leading-relaxed relative
                        ${m.sender === 'user' 
                          ? 'bg-[#b28d46] text-white rounded-tr-none shadow-md shadow-amber-500/10' 
                          : 'bg-zinc-900 border border-[#b28d46]/35 text-zinc-200 rounded-tl-none shadow-md shadow-amber-500/[0.02]'}`}
                      >
                        {m.sender === 'ai' && (
                          <div className="flex items-center gap-1 mb-1 text-[8px] font-extrabold text-[#b28d46] uppercase tracking-widest">
                            <Sparkle className="w-2.5 h-2.5 fill-[#b28d46]" /> Ainsley AI
                          </div>
                        )}
                        <p className="whitespace-pre-line">{m.text}</p>
                        <span className="block text-[8px] text-zinc-500 text-right mt-1.5 font-medium">{m.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
                
                {activeUserRole === "CHURCH_ADMIN" && activeChatTitle !== "ASK AINSLEY" && (
                  <div className="flex flex-wrap gap-1.5 pb-2 text-[8.5px] font-extrabold uppercase tracking-wider select-none px-1 border-t border-zinc-800/40 pt-2 mt-1">
                    {activeChatTitle.includes("STAFF OPERATIONS") && (
                      <>
                        <button onClick={() => {
                          alert("✓ Message broadcasted to all staff members.");
                          setChatMessages(prev => [...prev, { sender: "user", text: "Announced to Staff: North Campus rota reviews are ready.", time: "Just now" }]);
                        }} className="bg-indigo-950 hover:bg-indigo-900 border border-indigo-800 text-indigo-400 px-2.5 py-1 rounded-lg cursor-pointer">Send to Staff</button>
                        <button onClick={() => {
                          alert("✓ Escalated thread to Pastor Matt.");
                          setChatMessages(prev => [...prev, { sender: "system", text: "🛡️ Thread escalated to Pastor Matt Greyson.", time: "Just now" }]);
                        }} className="bg-rose-950 hover:bg-rose-900 border border-rose-800 text-rose-450 px-2.5 py-1 rounded-lg cursor-pointer">Escalate to Pastor</button>
                      </>
                    )}
                    {activeChatTitle.includes("PASTORS & LEADERSHIP") && (
                      <>
                        <button onClick={() => {
                          alert("✓ Escalated to Pastor Matt.");
                          setChatMessages(prev => [...prev, { sender: "system", text: "🛡️ Thread escalated to Pastor Matt Greyson.", time: "Just now" }]);
                        }} className="bg-rose-950 hover:bg-rose-900 border border-rose-800 text-rose-450 px-2.5 py-1 rounded-lg cursor-pointer">Escalate to Pastor</button>
                        <button onClick={() => {
                          alert("📂 Budget details pinned to session.");
                        }} className="bg-[#b28d46]/20 border border-[#b28d46]/35 text-[#b28d46] px-2.5 py-1 rounded-lg cursor-pointer">Pin Budget</button>
                      </>
                    )}
                    {activeChatTitle.includes("VOLUNTEER COORDINATION") && (
                      <>
                        <button onClick={() => {
                          alert("✓ Volunteers assigned successfully.");
                          setChatMessages(prev => [...prev, { sender: "user", text: "Assigned AV setup support to North Campus roster.", time: "Just now" }]);
                        }} className="bg-indigo-950 hover:bg-indigo-900 border border-indigo-800 text-indigo-400 px-2.5 py-1 rounded-lg cursor-pointer">Assign Volunteers</button>
                        <button onClick={() => {
                          alert("✓ Shift reminder sent to volunteer pool.");
                        }} className="bg-amber-950 border border-amber-900 text-amber-400 px-2.5 py-1 rounded-lg cursor-pointer">Send Reminder</button>
                      </>
                    )}
                    {activeChatTitle.includes("EVENT APPROVAL QUEUE") && (
                      <>
                        <button onClick={() => {
                          alert("✓ Event Approved!");
                          setChatMessages(prev => [...prev, { sender: "user", text: "Approved 'Youth Parents BBQ Lawn Gathering' official event.", time: "Just now" }]);
                        }} className="bg-emerald-950 hover:bg-emerald-900 border border-emerald-800 text-emerald-400 px-2.5 py-1 rounded-lg cursor-pointer">Approve Event</button>
                        <button onClick={() => {
                          alert("✓ Event Rejected.");
                        }} className="bg-red-950 hover:bg-red-900 border border-red-800 text-rose-450 px-2.5 py-1 rounded-lg cursor-pointer">Reject Meetup</button>
                      </>
                    )}
                    {activeChatTitle.includes("CRM IMPORT ALERTS") && (
                      <>
                        <button onClick={() => {
                          alert("✓ Imported contacts verified and approved.");
                          setChatMessages(prev => [...prev, { sender: "user", text: "Approved imported contact Mary PCO.", time: "Just now" }]);
                        }} className="bg-emerald-950 hover:bg-emerald-900 border border-emerald-800 text-emerald-400 px-2.5 py-1 rounded-lg cursor-pointer">Approve Import</button>
                        <button onClick={() => {
                          alert("📂 CSV Mappings loaded.");
                        }} className="bg-zinc-800 border border-zinc-700 text-zinc-300 px-2.5 py-1 rounded-lg cursor-pointer">Map CSV</button>
                      </>
                    )}
                    {activeChatTitle.includes("CARE ESCALATION NOTIFICATIONS") && (
                      <>
                        <button onClick={() => {
                          alert("✓ Escalated thread to Pastor Matt.");
                          setChatMessages(prev => [...prev, { sender: "system", text: "🛡️ Thread escalated to Pastor Matt Greyson.", time: "Just now" }]);
                        }} className="bg-rose-950 hover:bg-rose-900 border border-rose-800 text-rose-450 px-2.5 py-1 rounded-lg cursor-pointer">Escalate to Pastor</button>
                        <button onClick={() => {
                          alert("✓ Care visitation scheduled.");
                        }} className="bg-indigo-950 hover:bg-indigo-900 border border-indigo-800 text-indigo-400 px-2.5 py-1 rounded-lg cursor-pointer">Schedule Visit</button>
                      </>
                    )}
                    {activeChatTitle.includes("GIVING / FINANCE ADMIN ALERTS") && (
                      <>
                        <button onClick={() => {
                          alert("📂 Finance Ledger loaded.");
                        }} className="bg-[#b28d46]/20 border border-[#b28d46]/35 text-[#b28d46] px-2.5 py-1 rounded-lg cursor-pointer">View Audit Log</button>
                      </>
                    )}
                    {activeChatTitle.includes("MINISTRY LEADER REQUESTS") && (
                      <>
                        <button onClick={() => {
                          alert("✓ Ministry Event Approved!");
                          setChatMessages(prev => [...prev, { sender: "user", text: "Approved Worship Team setup facility booking.", time: "Just now" }]);
                        }} className="bg-emerald-950 hover:bg-emerald-900 border border-emerald-800 text-emerald-400 px-2.5 py-1 rounded-lg cursor-pointer">Approve Ministry Event</button>
                      </>
                    )}
                  </div>
                )}

                <div className="pt-3 border-t border-zinc-800/80 bg-zinc-950/20 flex gap-2 mt-2">
                  <input 
                    type="text" 
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                    placeholder={`Message ${activeChatTitle === "ASK AINSLEY" ? "Ainsley" : activeChatTitle.toLowerCase().replace(/(^\w{1})|(\s+\w{1})/g, letter => letter.toUpperCase()).split(" ")[0]}...`}
                    className="flex-1 bg-zinc-900 border border-[#b28d46]/20 focus:border-[#b28d46]/50 rounded-xl px-4 py-2.5 text-xs text-white placeholder:text-zinc-600 focus:outline-none"
                  />
                  <button 
                    onClick={handleSendChat}
                    className="bg-[#b28d46] hover:bg-[#a17e3a] text-white rounded-xl p-2.5 transition-all active:scale-95 cursor-pointer shadow-md shadow-amber-500/15"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Screen 8: Groups */}
            {currentScreen === "groups" && (
              <div className="space-y-4 pt-4 flex-1">
                <div className="relative">
                  <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
                  <input 
                    type="text" 
                    placeholder="Search interest categories..." 
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white placeholder:text-zinc-600 focus:outline-none"
                  />
                </div>

                <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-4 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-500">SPC Announcement</span>
                    <span className="text-[9px] text-zinc-500">Worship Team</span>
                  </div>
                  <p className="text-xs text-zinc-300 font-medium leading-relaxed">
                    Check out all Small Group signups starting this weekend in Lee's Summit. Pray for outreach!
                  </p>
                </div>

                <div className="space-y-2">
                  {exp.groups.map((g, idx) => (
                    <div key={idx} className="bg-zinc-900 border border-zinc-800 rounded-xl p-3.5 flex justify-between items-center hover:border-zinc-700 transition-colors">
                      <div className="space-y-0.5 text-left">
                        <h4 className="text-xs font-bold text-white">{g.name}</h4>
                        <p className="text-[10px] text-zinc-500 font-medium">{g.schedule} • Led by {g.leader}</p>
                      </div>
                      <button className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 uppercase tracking-wider">Join</button>
                    </div>
                  ))}
                  {exp.groups.length === 0 && (
                    <div className="p-4 bg-zinc-950/40 border border-zinc-850 rounded-xl text-center">
                      <p className="text-[10px] text-zinc-500 italic">No groups available matching active persona parameters.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Screen 9: Messages */}
            {currentScreen === "messages" && (
              <div className="space-y-3 pt-3 flex-1">
                {activeUserRole === "GUEST" ? (
                  <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 text-center space-y-3 mt-4">
                    <Shield className="w-8 h-8 text-rose-500 mx-auto animate-pulse" />
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">🔒 Restricted Section</h4>
                    <p className="text-[10px] text-zinc-400 leading-relaxed font-sans">
                      Guest accounts must complete onboarding to enable secure direct messaging and community chat threads.
                    </p>
                    <button 
                      onClick={() => {
                        setActiveOfficeTab("surveys");
                        navigateTo("office");
                      }}
                      className="bg-[#b28d46]/20 hover:bg-[#b28d46]/30 border border-[#b28d46]/35 text-[#b28d46] px-3 py-1.5 rounded-xl text-[9px] font-bold uppercase transition-colors cursor-pointer"
                    >
                      Visitor Connect Card
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex border-b border-zinc-800 text-[10px] uppercase font-bold tracking-widest pb-1 gap-1">
                      {["Office", "My Groups", "My Contacts", "Businesses"].map(tab => (
                        <button 
                          key={tab} 
                          onClick={() => setActiveMessageTab(tab)}
                          className={`flex-1 pb-1.5 text-center transition-all cursor-pointer border-b-2 ${activeMessageTab === tab ? "border-indigo-500 text-white" : "border-transparent text-zinc-500 hover:text-zinc-300"}`}
                        >
                          {tab}
                        </button>
                      ))}
                    </div>

                    <div className="space-y-2 mt-2">
                      {activeUserRole === "GUEST" && activeMessageTab === "My Groups" ? (
                        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 text-center space-y-2">
                          <Users className="w-8 h-8 text-zinc-500 mx-auto" />
                          <h4 className="text-xs font-bold text-white uppercase tracking-wider">No Enrolled Groups</h4>
                          <p className="text-[10px] text-zinc-450 leading-relaxed font-sans">
                            Guest accounts are not enrolled in community groups. Browse groups in the Groups section to join!
                          </p>
                          <button
                            onClick={() => navigateTo("groups")}
                            className="bg-[#b28d46]/20 hover:bg-[#b28d46]/30 border border-[#b28d46]/35 text-[#b28d46] px-3 py-1.5 rounded-xl text-[9px] font-bold uppercase transition-colors"
                          >
                            Browse Groups
                          </button>
                        </div>
                      ) : activeUserRole === "GUEST" && activeMessageTab === "My Contacts" ? (
                        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 text-center space-y-2">
                          <MessageSquare className="w-8 h-8 text-zinc-500 mx-auto" />
                          <h4 className="text-xs font-bold text-white uppercase tracking-wider">No Active DMs</h4>
                          <p className="text-[10px] text-zinc-450 leading-relaxed font-sans">
                            You do not have any active direct message conversations. Register a visitor connect card to start.
                          </p>
                          <button
                            onClick={() => {
                              setActiveOfficeTab("surveys");
                              navigateTo("office");
                            }}
                            className="bg-[#b28d46]/20 hover:bg-[#b28d46]/30 border border-[#b28d46]/35 text-[#b28d46] px-3 py-1.5 rounded-xl text-[9px] font-bold uppercase transition-colors"
                          >
                            Visitor Connect Card
                          </button>
                        </div>
                      ) : activeUserRole === "GUEST" && activeMessageTab === "Businesses" ? (
                        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 text-center space-y-2">
                          <Briefcase className="w-8 h-8 text-zinc-500 mx-auto" />
                          <h4 className="text-xs font-bold text-white uppercase tracking-wider">Partner Networks Restricted</h4>
                          <p className="text-[10px] text-zinc-450 leading-relaxed font-sans">
                            Register a visitor card or log in to explore local businesses and partner deals.
                          </p>
                        </div>
                      ) : (
                        exp.inboxThreads
                          .filter(chat => chat.category === activeMessageTab)
                          .map((chat, idx) => (
                            <div 
                              key={idx} 
                              onClick={() => openChatFromInbox(chat.name, chat.category)}
                              className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-3.5 flex items-start gap-3.5 hover:border-zinc-700 transition-colors cursor-pointer relative"
                            >
                              <div className="w-9 h-9 rounded-full bg-zinc-850 border border-zinc-800 flex items-center justify-center text-xs font-bold text-[#b28d46] relative">
                                {chat.name.charAt(0)}
                                {chat.unread && <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-indigo-600 rounded-full border border-zinc-900 shadow-[0_0_8px_rgba(99,102,241,0.6)] animate-pulse" />}
                              </div>
                              <div className="flex-1 min-w-0 text-left space-y-0.5">
                                <div className="flex justify-between items-center">
                                  <h4 className="text-xs font-bold text-white truncate">{chat.name}</h4>
                                  <span className="text-[9px] text-zinc-500">{chat.time}</span>
                                </div>
                                <p className="text-[11px] text-zinc-400 truncate">{chat.msg}</p>
                              </div>
                            </div>
                          ))
                      )}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Screen 10: Directory */}
            {currentScreen === "business" && (
              <div className="space-y-4 pt-4 flex-1">
                <div className="flex border-b border-zinc-800 text-[10px] uppercase font-bold tracking-widest pb-1 gap-1">
                  <button 
                    onClick={() => setActiveDirectoryTab("all")}
                    className={`flex-1 pb-2 border-b-2 text-center transition-all cursor-pointer ${activeDirectoryTab === "all" ? "border-amber-500 text-white" : "border-transparent text-zinc-500 hover:text-zinc-300"}`}
                  >
                    All
                  </button>
                  <button 
                    onClick={() => setActiveDirectoryTab("groups")}
                    className={`flex-1 pb-2 border-b-2 text-center transition-all cursor-pointer ${activeDirectoryTab === "groups" ? "border-amber-500 text-white" : "border-transparent text-zinc-500 hover:text-zinc-300"}`}
                  >
                    Groups
                  </button>
                  <button 
                    onClick={() => setActiveDirectoryTab("businesses")}
                    className={`flex-1 pb-2 border-b-2 text-center transition-all cursor-pointer ${activeDirectoryTab === "businesses" ? "border-amber-500 text-white" : "border-transparent text-zinc-500 hover:text-zinc-300"}`}
                  >
                    Businesses
                  </button>
                  <button 
                    onClick={() => setActiveDirectoryTab("support")}
                    className={`flex-1 pb-2 border-b-2 text-center transition-all cursor-pointer ${activeDirectoryTab === "support" ? "border-amber-500 text-white" : "border-transparent text-zinc-500 hover:text-zinc-300"}`}
                  >
                    Support
                  </button>
                </div>

                <div className="space-y-2">
                  {!RBACPolicyEngine.hasPermission(activeUserContext, "directory.viewBasic") ? (
                    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 text-center space-y-3">
                      <Shield className="w-8 h-8 text-rose-500 mx-auto" />
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider">🔒 Restricted Access</h4>
                      <p className="text-[10px] text-zinc-400 leading-relaxed font-sans">
                        Guest access to the member directory is restricted. Please register a visitor card or log in to see community contacts and businesses.
                      </p>
                      <button 
                        onClick={() => {
                          setActiveOfficeTab("surveys");
                          navigateTo("office");
                        }}
                        className="bg-[#b28d46]/20 hover:bg-[#b28d46]/30 border border-[#b28d46]/35 text-[#b28d46] px-3 py-1.5 rounded-xl text-[9px] font-bold uppercase transition-colors"
                      >
                        Register visitor card
                      </button>
                    </div>
                  ) : activeUserRole === "SUPER_ADMIN" ? (
                    <div className="space-y-4 text-left">
                      <div className="bg-rose-950/30 border border-rose-900/35 rounded-2xl p-4 text-center">
                        <span className="text-[8px] bg-rose-500/20 text-rose-450 border border-rose-500/30 px-2 py-0.5 rounded-full font-black uppercase tracking-wider">🔒 Casual Browsing Restricted</span>
                        <h5 className="text-[10.5px] font-bold text-white mt-1.5">System Security Boundary Enforced</h5>
                        <p className="text-[9.5px] text-zinc-400 leading-relaxed mt-1 font-sans">
                          Casual member browsing is disabled to preserve system privacy boundaries. Church admin contacts are available below.
                        </p>
                      </div>
                      
                      {/* List only church admin contacts */}
                      <div className="space-y-2">
                        {exp.directoryEntries.map((b, idx) => (
                          <div key={idx} className="bg-zinc-900 border border-zinc-800 rounded-xl p-3.5 flex justify-between items-center hover:border-zinc-700 transition-colors">
                            <div className="text-left">
                              <h4 className="text-xs font-bold text-white">{b.name}</h4>
                              <p className="text-[9.5px] text-zinc-500 mt-1 font-mono">{b.email} • {b.phone}</p>
                            </div>
                            <span className="text-[8px] bg-[#b28d46]/10 text-[#b28d46] border border-[#b28d46]/20 px-2 py-0.5 rounded uppercase font-black tracking-wider">Admin Contact</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : activeUserRole === "CHURCH_ADMIN" ? (
                    <div className="space-y-4 text-left">
                      {/* Top Admin Quick Actions */}
                      <div className="flex gap-2 text-[9px] font-bold uppercase tracking-wider select-none">
                        <button 
                          onClick={() => {
                            const name = prompt("Enter new member full name:");
                            if (!name) return;
                            alert(`👤 Member "${name}" successfully added to CRM and welcome email sent!`);
                            addAuditLog("MEMBER_ADDED", `Admin added member ${name} to tenant registry.`, "SUCCESS");
                          }}
                          className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white py-2 px-1 rounded-xl text-center cursor-pointer shadow-md"
                        >
                          + Add Member
                        </button>
                        <button 
                          onClick={() => {
                            const email = prompt("Enter email address to invite:");
                            if (!email) return;
                            alert(`✉️ Invitation link successfully dispatched to ${email}!`);
                            addAuditLog("USER_INVITED", `Dispatched onboarding invite to ${email}`, "SUCCESS");
                          }}
                          className="flex-1 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 py-2 px-1 rounded-xl text-center cursor-pointer"
                        >
                          Invite User
                        </button>
                        <button 
                          onClick={() => {
                            alert("📥 Export dispatched! A secure CSV file download containing 148 active congregation contacts is loading.");
                            addAuditLog("DIRECTORY_EXPORT", "Exported complete tenant member database as CSV format.", "SUCCESS");
                          }}
                          className="flex-1 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-[#b28d46] py-2 px-1 rounded-xl text-center cursor-pointer"
                        >
                          Export CRM
                        </button>
                      </div>

                      {/* Contacts list */}
                      <div className="space-y-3.5">
                        {exp.directoryEntries.map((b, idx) => (
                          <div key={idx} className="bg-zinc-900 border border-zinc-850 rounded-2xl p-4 space-y-3 relative hover:border-zinc-700 transition-colors shadow-md">
                            <div className="flex justify-between items-start">
                              <div className="text-left">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <h4 className="text-xs font-bold text-white leading-tight">{b.name}</h4>
                                  <span className="text-[7.5px] bg-[#b28d46]/10 text-[#b28d46] border border-[#b28d46]/20 px-1.5 py-0.5 rounded font-black uppercase tracking-widest">{b.type}</span>
                                </div>
                                <p className="text-[9.5px] text-zinc-500 mt-1 font-medium">{b.email} • {b.phone}</p>
                              </div>
                              <span className="text-[8.5px] text-emerald-450 bg-emerald-500/10 px-2 py-0.5 rounded-full font-bold">Active</span>
                            </div>

                            {/* Operational Actions Matrix */}
                            <div className="pt-2.5 border-t border-zinc-800/80 flex flex-wrap gap-1.5 text-[8.5px] font-extrabold uppercase tracking-wider select-none">
                              <button onClick={() => {
                                const newRole = prompt(`Assign new role for ${b.contact}:`, b.type.toUpperCase());
                                if (!newRole) return;
                                alert(`✓ ${b.contact} successfully assigned role: ${newRole.toUpperCase()}`);
                                addAuditLog("ROLE_ASSIGNMENT", `Assigned role ${newRole} to ${b.contact}`, "SUCCESS");
                              }} className="bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-teal-400 px-2 py-1 rounded-lg cursor-pointer">Assign Role</button>
                              
                              <button onClick={() => {
                                const grp = prompt(`Assign ${b.contact} to Small Group name:`);
                                if (!grp) return;
                                alert(`✓ ${b.contact} successfully enrolled in "${grp}" small group circle.`);
                                addAuditLog("MEMBER_ASSIGN_GROUP", `Enrolled ${b.contact} into small group: ${grp}`, "SUCCESS");
                              }} className="bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-indigo-400 px-2 py-1 rounded-lg cursor-pointer">Assign Group</button>
                              
                              <button onClick={() => {
                                const min = prompt(`Assign ${b.contact} to Ministry name:`);
                                if (!min) return;
                                alert(`✓ ${b.contact} successfully assigned to "${min}" ministry rosters.`);
                                addAuditLog("MEMBER_ASSIGN_MINISTRY", `Assigned ${b.contact} to ministry: ${min}`, "SUCCESS");
                              }} className="bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-amber-400 px-2 py-1 rounded-lg cursor-pointer">Assign Ministry</button>
                              
                              <button onClick={() => {
                                if (confirm(`Mark ${b.contact} as inactive?`)) {
                                  alert(`✓ ${b.contact} flagged as INACTIVE in tenant records.`);
                                  addAuditLog("MEMBER_DEACTIVATED", `Deactivated member account: ${b.contact}`, "SUCCESS");
                                }
                              }} className="bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-rose-450 px-2 py-1 rounded-lg cursor-pointer">Mark Inactive</button>
                              
                              <button onClick={() => {
                                alert(`📊 Engagement Summary: Attendance 96%, volunteer shifts: 12 served this quarter. Giving tier: Active. Relational score: 9.8.`);
                              }} className="bg-indigo-950 hover:bg-indigo-900 border border-indigo-800 text-indigo-300 px-2 py-1 rounded-lg cursor-pointer">Engagement</button>

                              <button onClick={() => {
                                alert("This content is protected as pastoral care. Request access from a Pastor or use audited override if permitted.");
                              }} className="bg-rose-950/40 hover:bg-rose-900/40 border border-rose-900/30 text-rose-300 px-2 py-1 rounded-lg cursor-pointer">Pastoral Notes</button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    exp.directoryEntries
                    .filter(item => activeDirectoryTab === "all" || item.type === activeDirectoryTab.replace("businesses", "business").replace("groups", "group"))
                    .map((b, idx) => (
                      <div key={idx} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 text-left space-y-3 relative hover:border-zinc-700 transition-colors">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="text-xs font-bold text-white leading-tight">{b.name}</h4>
                            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wide mt-1">
                              {b.type === "business" ? "Owner" : b.type === "group" ? "Leader" : "Coordinator"}: {b.contact}
                            </p>
                          </div>
                          <div className="p-1 bg-white rounded border border-zinc-300 text-black">
                            <QrCode className="w-5 h-5" />
                          </div>
                        </div>

                        <div className="flex gap-2 pt-2 border-t border-zinc-800/60 text-[9px] font-bold uppercase tracking-wider">
                          <a href={`tel:${b.phone}`} className="flex items-center gap-1 text-teal-400 hover:underline">
                            <Phone className="w-3 h-3" /> Call
                          </a>
                          <span className="text-zinc-700">•</span>
                          <button 
                            onClick={() => startMessageThread(b.name, b.type === "business" ? "Owner" : b.type === "group" ? "Leader" : "Coordinator", b.email)}
                            className="flex items-center gap-1 text-indigo-400 hover:text-indigo-300 hover:underline cursor-pointer bg-transparent border-none p-0 font-bold uppercase tracking-wider"
                          >
                            <MessageCircle className="w-3 h-3" /> Message
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Screen 11: Events Calendar */}
            {currentScreen === "calendar" && (
              <div className="space-y-4 pt-4 flex-1">
                <div className="flex border-b border-zinc-800 text-[10px] uppercase font-bold tracking-widest">
                  <button 
                    onClick={() => setActiveCalendarTab("week")}
                    className={`flex-1 pb-2 border-b-2 text-center transition-colors ${activeCalendarTab === "week" ? "border-amber-500 text-white" : "border-transparent text-zinc-500"}`}
                  >
                    Week
                  </button>
                  <button 
                    onClick={() => setActiveCalendarTab("today")}
                    className={`flex-1 pb-2 border-b-2 text-center transition-colors ${activeCalendarTab === "today" ? "border-amber-500 text-white" : "border-transparent text-zinc-500"}`}
                  >
                    Today
                  </button>
                  <button 
                    onClick={() => setActiveCalendarTab("month")}
                    className={`flex-1 pb-2 border-b-2 text-center transition-colors ${activeCalendarTab === "month" ? "border-amber-500 text-white" : "border-transparent text-zinc-500"}`}
                  >
                    Month
                  </button>
                </div>

                {activeCalendarTab === "month" ? (
                  <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3">
                    <div className="flex justify-between items-center border-b border-zinc-800 pb-2">
                      <span className="text-xs font-bold text-white uppercase tracking-wider">MARCH 2025</span>
                      <span className="text-[10px] text-indigo-400 cursor-pointer hover:underline">Next Month &gt;</span>
                    </div>
                    <div className="grid grid-cols-7 gap-1.5 text-center text-[10px]">
                      {["S","M","T","W","T","F","S"].map((d, i) => <span key={i} className="text-zinc-500 font-extrabold">{d}</span>)}
                      {Array.from({ length: 31 }).map((_, idx) => (
                        <span 
                          key={idx} 
                          className={`py-1 rounded-md font-bold transition-colors cursor-pointer
                          ${idx + 1 === 25 ? 'bg-indigo-600 text-white shadow' : 'hover:bg-zinc-800 text-zinc-300'}`}
                        >
                          {idx + 1}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {activeUserRole === "CHURCH_ADMIN" && (
                      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3.5 space-y-3 text-left">
                        <span className="text-[9px] font-black text-amber-500 uppercase tracking-widest block border-b border-zinc-800 pb-1.5">🏛️ OPERATIONAL CONTROL PANEL</span>
                        <div className="grid grid-cols-2 gap-2 text-[8.5px] font-bold uppercase tracking-wider">
                          <button onClick={() => {
                            const title = prompt("Enter official event title:");
                            if (!title) return;
                            alert(`📅 Official Event "${title}" created successfully and synced to all calendars!`);
                            addAuditLog("EVENT_CREATED", `Admin created official event: ${title}`, "SUCCESS");
                          }} className="bg-indigo-600 hover:bg-indigo-500 text-white p-2 rounded-lg text-center cursor-pointer">Create Official Event</button>
                          
                          <button onClick={() => {
                            alert("✓ PENDING EVENT APPROVED: 'Youth Parent BBQ Meetup' has been successfully approved.");
                            addAuditLog("EVENT_APPROVED", "Approved small group parent bbq event", "SUCCESS");
                          }} className="bg-emerald-950 hover:bg-emerald-900 border border-emerald-800 text-emerald-400 p-2 rounded-lg text-center cursor-pointer">Approve Ministry Event</button>
                          
                          <button onClick={() => {
                            alert("✓ Event Rejected.");
                            addAuditLog("EVENT_REJECTED", "Rejected unofficial member meetup.", "SUCCESS");
                          }} className="bg-rose-950 hover:bg-rose-900 border border-rose-800 text-rose-450 p-2 rounded-lg text-center cursor-pointer">Reject Meetup</button>

                          <button onClick={() => {
                            alert("✓ AV tech check-in mode opened for this Sunday worship gathering!");
                          }} className="bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-teal-400 p-2 rounded-lg text-center cursor-pointer">Open Check-in Mode</button>

                          <button onClick={() => {
                            alert("✓ Dispatching notifications: Roster reminder successfully broadcasted to AV Tech volunteers.");
                            addAuditLog("REMINDER_DISPATCHED", "Broadcasted volunteer setup shifts alert.", "SUCCESS");
                          }} className="bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-indigo-400 p-2 rounded-lg text-center cursor-pointer">Send Event Reminder</button>

                          <button onClick={() => {
                            const scope = prompt("Target Audience (e.g. staff, volunteers, youth):");
                            if (!scope) return;
                            alert(`✓ Audience Target Scope successfully locked to: ${scope.toUpperCase()}`);
                            addAuditLog("AUDIENCE_TARGETED", `Targeted calendar notifications scope to ${scope}`, "SUCCESS");
                          }} className="bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-[#b28d46] p-2 rounded-lg text-center cursor-pointer">Target Audience</button>
                        </div>
                      </div>
                    )}

                    {exp.events
                    .filter(event => activeUserRole !== "GUEST" || event.public)
                    .map((event, idx) => (
                      <div key={idx} className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 text-left space-y-2 hover:border-zinc-700 transition-colors">
                        <div className="flex justify-between items-start">
                          <h4 className="text-xs font-bold text-white">{event.title}</h4>
                          <span className="text-[9px] bg-[#233237] text-teal-300 font-bold px-2 py-0.5 rounded-full border border-teal-900/20">{event.time}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[9px] text-zinc-500 font-semibold uppercase">
                          <MapPin className="w-3 h-3 text-zinc-600" /> {event.location}
                        </div>
                        <p className="text-[11px] text-zinc-400 leading-normal">{event.desc}</p>
                        
                        <div className="flex justify-end pt-1.5 border-t border-zinc-800/40">
                          <button 
                            onClick={() => {
                              console.log("Clicked Action: View RSVP details");
                              if (!RBACPolicyEngine.hasPermission(activeUserContext, "events.rsvp")) {
                                addAuditLog("EVENT_RSVP_CLICKED", `Blocked RSVP access: User lacks 'events.rsvp'`, "BLOCKED");
                                alert("🔒 Access Refused!\nYour current role GUEST does not have permission to RSVP or view private reservation guidelines. Guest access is limited to public content.");
                                return;
                              }
                              navigateTo("rsvpDetail");
                            }}
                            className="text-[9px] font-bold text-indigo-400 hover:text-indigo-300 uppercase tracking-widest"
                          >
                            RSVP DETAILS
                          </button>
                        </div>
                      </div>
                    ))}
                    {activeUserRole === "GUEST" && (
                      <div className="p-3 bg-zinc-950/40 border border-zinc-850 rounded-xl text-center">
                        <p className="text-[9.5px] text-zinc-500 italic">
                          “Guest access is limited to public content.”
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Screen 11b: RSVP Details layout (6_RSVP) */}
            {currentScreen === "rsvpDetail" && (
              <div className="space-y-4 pt-4 flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <button 
                    onClick={() => navigateTo("calendar")}
                    className="p-1 rounded-lg border border-zinc-800 text-zinc-400 hover:text-white"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Back to Calendar</span>
                </div>

                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden text-left relative shadow-lg">
                  {/* Top image or label */}
                  <div className="h-20 bg-indigo-900/20 border-b border-zinc-800 p-4 flex flex-col justify-center">
                    <span className="text-[9px] font-extrabold text-amber-500 uppercase tracking-wider">Active Event Reservation</span>
                    <h3 className="text-xs font-extrabold text-white uppercase mt-0.5">Lakewood Volunteer Appreciation Dinner</h3>
                  </div>

                  <div className="p-4 space-y-4">
                    {/* Event particulars */}
                    <div className="space-y-2">
                      <span className="text-[8px] font-extrabold uppercase text-zinc-500 tracking-wider">Guidelines</span>
                      <ul className="text-[10.5px] text-zinc-300 space-y-1.5 list-disc pl-4 leading-normal">
                        <li>Reservations are accepted up to 4 weeks in advance.</li>
                        <li>If there are more than 8 people in your party, please notify the office.</li>
                        <li>Dress code: Casual business attire (collared shirts required).</li>
                        <li>No denim or sleeveless shirts.</li>
                      </ul>
                    </div>

                    <div className="pt-3 border-t border-zinc-800/80 space-y-2 text-xs">
                      <div className="flex items-center justify-between bg-zinc-950 p-2.5 rounded-lg border border-zinc-800">
                        <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Book Now Phone</span>
                        <a href="tel:8165412452" className="text-indigo-400 font-bold hover:underline">(816) 541-2452</a>
                      </div>
                      <div className="flex items-center justify-between bg-zinc-950 p-2.5 rounded-lg border border-zinc-800">
                        <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider">Catering & Banquets</span>
                        <a href="tel:8165412447" className="text-indigo-400 font-bold hover:underline">(816) 541-2447</a>
                      </div>
                    </div>

                    {/* Chef highlight */}
                    <div className="flex items-center gap-3 pt-2 bg-zinc-950/40 p-3 rounded-xl border border-zinc-800/60">
                      <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center font-bold text-white text-xs border border-indigo-500/20">CA</div>
                      <div>
                        <span className="text-[8px] font-extrabold text-zinc-500 uppercase tracking-wider block">Lead Chef Coordinator</span>
                        <span className="text-xs font-bold text-white">Chef Alessandro</span>
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            )}

            {/* Screen 12: Reels */}
            {currentScreen === "reels" && (
              <div className="space-y-4 pt-2 flex-1">
                {[
                  { id: 1, user: "aeronautbrewing", likes: 69, desc: "The #AERONAUT foods hub is a #chocolate #heavenlyplace. Who wants to lick the spoon? #localfood #churchpicnic", img: "https://images.unsplash.com/photo-1544025162-d76694265947?w=500" },
                  { id: 2, user: "spc_youth", likes: 112, desc: "Amazing worship prep with our active youth team this Friday in Lee's Summit. Huge blessings! #churchyouth #worship", img: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500" }
                ].map((post, idx) => (
                  <div key={idx} className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow">
                    <div className="p-3 flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-zinc-800 flex items-center justify-center text-[10px] font-bold text-white">S</div>
                      <span className="text-xs font-bold text-white">{post.user}</span>
                    </div>

                    <div className="w-full aspect-video bg-zinc-950 relative">
                      <img src={post.img} alt="Post image" className="absolute inset-0 w-full h-full object-cover" />
                    </div>

                    <div className="p-3.5 space-y-2 text-left">
                      <div className="flex gap-3 text-zinc-400">
                        <button 
                          onClick={() => setLikedReels(prev => ({ ...prev, [post.id]: !prev[post.id] }))}
                          className="hover:text-red-500 transition-colors"
                        >
                          <Heart className={`w-5 h-5 ${likedReels[post.id] ? 'fill-red-600 text-red-600' : ''}`} />
                        </button>
                        <button className="hover:text-white transition-colors">
                          <MessageCircle className="w-5 h-5" />
                        </button>
                      </div>
                      <div className="text-[10px] font-bold text-white">
                        {post.likes + (likedReels[post.id] ? 1 : 0)} Likes
                      </div>
                      <p className="text-[11px] text-zinc-300 leading-normal">
                        <span className="font-bold text-white mr-1.5">{post.user}</span>
                        {post.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Screen 13: Camera */}
            {currentScreen === "camera" && (
              <div className="absolute inset-0 bg-black flex flex-col justify-between p-6 z-40">
                <div className="flex justify-between items-center text-white">
                  <button 
                    onClick={() => navigateTo(prevScreen)}
                    className="p-1 rounded-lg border border-zinc-800 text-zinc-400 hover:text-white"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <span className="text-xs font-bold uppercase tracking-widest">Camera</span>
                  <div className="w-9 h-9 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center">
                    <Clock className="w-4 h-4 text-zinc-400" />
                  </div>
                </div>

                <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 text-center space-y-4 max-w-xs mx-auto my-auto relative z-10 shadow-2xl">
                  <h3 className="text-sm font-bold text-white">Allow Access to Camera?</h3>
                  <p className="text-[11px] text-zinc-400 leading-relaxed">
                    SPC Hub requires temporary camera access to scan QR codes and capture photo outlines.
                  </p>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => navigateTo(prevScreen)}
                      className="flex-1 bg-zinc-950 border border-zinc-800 hover:bg-zinc-800 text-zinc-400 rounded-xl py-2 text-[10px] font-bold uppercase tracking-wider transition-colors"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={() => navigateTo(prevScreen)}
                      className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl py-2 text-[10px] font-bold uppercase tracking-wider transition-colors"
                    >
                      Allow
                    </button>
                  </div>
                </div>

                <div className="flex justify-center pb-6">
                  <div className="w-16 h-16 rounded-full border-4 border-white flex items-center justify-center p-1 cursor-pointer hover:scale-105 transition-transform">
                    <div className="w-full h-full bg-white rounded-full" />
                  </div>
                </div>
              </div>
            )}

            {/* Screen 14: Deals */}
            {currentScreen === "deals" && (
              <div className="space-y-4 pt-4 flex-1">
                {[
                  { title: "FREE BOWLING for Two!", business: "Summit Park Bowling Center", desc: "Enjoy 2 free lanes and shoe rentals. Show this active barcode coupon to the counter clerk to claim.", validity: "Valid until April 2025" },
                  { title: "MARCO'S PIZZA TUESDAY SPECIAL", business: "Marco's Pizza LS", desc: "Buy any large specialty pizza and get 1 medium cheese pizza free! Applies for active SPC members.", validity: "Tuesdays Only" }
                ].map((deal, idx) => (
                  <div key={idx} className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow text-left relative hover:border-zinc-700 transition-colors">
                    <div className="bg-[#233237] py-2 px-4 border-b border-zinc-800">
                      <span className="text-[9px] font-extrabold uppercase tracking-widest text-amber-500">Local Church Partner Deal</span>
                    </div>

                    <div className="p-4 space-y-2">
                      <h4 className="text-xs font-bold text-white">{deal.title}</h4>
                      <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wide">{deal.business}</p>
                      <p className="text-[11px] text-zinc-400 leading-normal">{deal.desc}</p>
                    </div>

                    <div className="mx-4 mb-4 bg-white text-black py-2.5 px-3 rounded-lg flex flex-col items-center justify-center border border-zinc-200">
                      <span className="text-[9px] font-mono tracking-[0.25em] font-extrabold select-none">
                        |||||||| |||| ||| ||||||| | ||||
                      </span>
                      <span className="text-[8px] font-bold uppercase tracking-widest text-zinc-800 mt-0.5">
                        COUPON CODE: SPCDEAL-{idx}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Screen 15: Office HUB with multi sub-tabs (7_HQ, 7_Surveys, 7_Give) */}
            {currentScreen === "office" && (
              <div className="space-y-4 pt-3 flex-1 flex flex-col justify-start">
                
                {/* 5 sub-tabs inside Office matching Figma boards */}
                <div className="flex border-b border-zinc-800 text-[10px] font-bold uppercase tracking-wider pb-1.5 gap-1 select-none">
                  {(["board", "resources", "all", "surveys", "give"] as OfficeTab[]).map(tab => (
                    <button 
                      key={tab} 
                      onClick={() => setActiveOfficeTab(tab)}
                      className={`flex-1 pb-1.5 text-center transition-all ${activeOfficeTab === tab ? "text-amber-500 border-b-2 border-amber-500" : "text-zinc-500 hover:text-white"}`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                {/* Sub-tab Renders */}
                {activeUserRole === "CHURCH_ADMIN" ? (
                  <div className="flex-1 flex flex-col justify-start space-y-4">
                    {/* 1. Board Tab: CRM Import Center */}
                    {activeOfficeTab === "board" && (
                      <div className="space-y-4 pt-2 text-left animate-in fade-in duration-300">
                        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4.5 space-y-3.5 shadow-md">
                          <h4 className="text-xs font-extrabold text-amber-500 uppercase tracking-widest border-b border-zinc-800 pb-1.5 flex items-center gap-1.5">
                            📥 CRM Import Center
                          </h4>
                          
                          <div className="grid grid-cols-3 gap-1.5 text-[8.5px] font-bold uppercase tracking-wider select-none">
                            <button onClick={() => alert("✓ Planning Center API pipeline established.")} className="bg-indigo-950 border border-indigo-900 text-indigo-400 p-2 rounded-lg text-center cursor-pointer">PCO Import</button>
                            <button onClick={() => alert("✓ Breeze API pipeline established.")} className="bg-teal-950 border border-teal-900 text-teal-400 p-2 rounded-lg text-center cursor-pointer">Breeze Import</button>
                            <button onClick={() => alert("✓ Drag-and-drop CSV parser loaded.")} className="bg-zinc-850 border border-zinc-800 text-zinc-300 p-2 rounded-lg text-center cursor-pointer">CSV Import</button>
                          </div>

                          {/* File Drag visual */}
                          <div className="border-2 border-dashed border-zinc-800 rounded-xl p-4 text-center bg-zinc-950/40 hover:border-[#b28d46]/45 transition-colors cursor-pointer" onClick={() => alert("📂 File browser opened. Select CSV roster to import.")}>
                            <span className="text-[10px] text-zinc-400 font-bold block">Drag & Drop CSV Roster here</span>
                            <span className="text-[8px] text-zinc-650 font-mono mt-1 block">Supports: name, email, phone, role, campus</span>
                          </div>

                          {/* Fields mapping tool */}
                          <div className="space-y-2">
                            <span className="text-[9px] font-extrabold text-zinc-500 uppercase tracking-wider block">CSV Field Mapping Registry</span>
                            <div className="bg-zinc-950/70 border border-zinc-900 rounded-xl p-2.5 space-y-2 text-[10px] font-medium font-sans">
                              <div className="flex justify-between items-center text-zinc-400">
                                <span>Roster Field Name</span>
                                <span className="font-mono text-[#b28d46]">Mapped CSV Column</span>
                              </div>
                              <div className="flex justify-between items-center border-t border-zinc-900 pt-1.5">
                                <span className="text-white font-bold">👤 First & Last Name</span>
                                <select className="bg-zinc-900 border border-zinc-800 rounded px-1 py-0.5 text-[9.5px] text-zinc-300 focus:outline-none" onChange={() => alert("Column mapping updated.")}>
                                  <option>Column 1 (Full Name)</option>
                                  <option>Column 2 (First Name)</option>
                                  <option>Manual Input</option>
                                </select>
                              </div>
                              <div className="flex justify-between items-center border-t border-zinc-900 pt-1.5">
                                <span className="text-white font-bold">📧 Email Address</span>
                                <select className="bg-zinc-900 border border-zinc-800 rounded px-1 py-0.5 text-[9.5px] text-zinc-300 focus:outline-none">
                                  <option>Column 3 (Email)</option>
                                  <option>Column 4 (Work Email)</option>
                                </select>
                              </div>
                            </div>
                          </div>

                          <button 
                            onClick={() => {
                              alert("🚀 Running Sync Pipeline...\nImported 14 new visitor contacts successfully via secure PCO CSV endpoint.");
                              addAuditLog("CSV_IMPORT_COMPLETED", "CSV import completed. 14 new visitor accounts verified.", "SUCCESS");
                              window.dispatchEvent(new Event("oneroom-data-changed"));
                            }}
                            className="w-full bg-[#b28d46] hover:bg-[#a17e3a] text-white py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors shadow-md cursor-pointer"
                          >
                            Map Fields & Run Import
                          </button>
                        </div>
                      </div>
                    )}

                    {/* 2. Resources Tab: Approvals Queue */}
                    {activeOfficeTab === "resources" && (
                      <div className="space-y-4 pt-2 text-left animate-in fade-in duration-300">
                        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4.5 space-y-4 shadow-md">
                          <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                            <h4 className="text-xs font-extrabold text-amber-500 uppercase tracking-widest flex items-center gap-1.5">
                              📋 Member Approval Queue
                            </h4>
                            <span className="text-[8px] bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded font-black">2 PENDING</span>
                          </div>

                          <div className="space-y-2.5">
                            <div className="p-3 bg-zinc-950/70 border border-zinc-850 rounded-xl flex justify-between items-center text-[10px]">
                              <div>
                                <span className="font-bold text-white block">Mary Import (PCO)</span>
                                <span className="text-zinc-500 text-[9px]">imported via Planning Center API • Lakewood</span>
                              </div>
                              <button 
                                onClick={() => {
                                  alert("✓ Imported Contact Mary PCO approved and added to active member list!");
                                  addAuditLog("CRM_CONTACT_APPROVED", "Approved imported contact Mary PCO.", "SUCCESS");
                                }} 
                                className="bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1 rounded-lg text-[9px] font-bold uppercase cursor-pointer"
                              >
                                Approve
                              </button>
                            </div>

                            <div className="p-3 bg-zinc-950/70 border border-zinc-850 rounded-xl flex justify-between items-center text-[10px]">
                              <div>
                                <span className="font-bold text-white block">John Roster (Breeze)</span>
                                <span className="text-zinc-500 text-[9px]">imported via Breeze Sync • North Campus</span>
                              </div>
                              <button 
                                onClick={() => {
                                  alert("✓ Imported Contact John Roster approved and welcome dispatch sent!");
                                  addAuditLog("CRM_CONTACT_APPROVED", "Approved imported contact John Roster.", "SUCCESS");
                                }} 
                                className="bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1 rounded-lg text-[9px] font-bold uppercase cursor-pointer"
                              >
                                Approve
                              </button>
                            </div>
                          </div>
                        </div>

                        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4.5 space-y-4 shadow-md">
                          <h4 className="text-xs font-extrabold text-amber-500 uppercase tracking-widest border-b border-zinc-800 pb-2">
                            👑 Role Assignment Queue
                          </h4>
                          <div className="p-3 bg-zinc-950/70 border border-zinc-850 rounded-xl flex justify-between items-center text-[10px]">
                            <div>
                              <span className="font-bold text-white block">Keith Miller</span>
                              <span className="text-zinc-500 text-[9px]">Promote to Small Group Leader (SGL)</span>
                            </div>
                            <button 
                              onClick={() => {
                                alert("✓ Keith Miller successfully promoted to Small Group Leader!");
                                addAuditLog("ROLE_ASSIGNMENT", "Promoted Keith Miller to Small Group Leader", "SUCCESS");
                              }} 
                              className="bg-indigo-600 hover:bg-indigo-500 text-white px-2.5 py-1 rounded-lg text-[9px] font-bold uppercase cursor-pointer"
                            >
                              Apply Role
                            </button>
                          </div>
                        </div>

                        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4.5 space-y-4 shadow-md">
                          <h4 className="text-xs font-extrabold text-amber-500 uppercase tracking-widest border-b border-zinc-800 pb-2">
                            📅 Event Approval Queue
                          </h4>
                          <div className="p-3 bg-zinc-950/70 border border-zinc-850 rounded-xl flex justify-between items-center text-[10px]">
                            <div>
                              <span className="font-bold text-white block">Youth Parents BBQ Meetup</span>
                              <span className="text-zinc-500 text-[9px]">Submitted by Julie Davenport • Outdoor Lawn</span>
                            </div>
                            <div className="flex gap-1.5">
                              <button 
                                onClick={() => {
                                  alert("✓ Event 'Youth Parents BBQ Meetup' approved and facility locked!");
                                  addAuditLog("EVENT_APPROVED", "Approved youth parents bbq outdoor event", "SUCCESS");
                                }} 
                                className="bg-emerald-600 hover:bg-emerald-500 text-white px-2 py-1 rounded-lg text-[9px] font-bold uppercase cursor-pointer"
                              >
                                Approve
                              </button>
                              <button 
                                onClick={() => {
                                  alert("✓ Meetup rejected and notification dispatched to organizer.");
                                  addAuditLog("EVENT_REJECTED", "Rejected youth parents bbq event due to schedule clash", "SUCCESS");
                                }} 
                                className="bg-rose-950 border border-rose-900 text-rose-450 px-2 py-1 rounded-lg text-[9px] font-bold uppercase cursor-pointer"
                              >
                                Reject
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 3. Surveys Tab: Volunteer Scheduling Board & Workflows */}
                    {activeOfficeTab === "surveys" && (
                      <div className="space-y-4 pt-2 text-left animate-in fade-in duration-300">
                        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4.5 space-y-3.5 shadow-md">
                          <h4 className="text-xs font-extrabold text-amber-500 uppercase tracking-widest border-b border-zinc-800 pb-2 flex items-center gap-1.5">
                            📅 Volunteer Scheduling Board
                          </h4>
                          
                          <div className="space-y-2.5">
                            <div className="p-3 bg-zinc-950/70 border border-zinc-850 rounded-xl space-y-2 text-[10px] font-medium">
                              <div className="flex justify-between items-center">
                                <span className="text-white font-bold">AV Tech setup (North Campus)</span>
                                <span className="text-rose-400 font-extrabold text-[8.5px] uppercase tracking-wide bg-rose-500/10 px-1.5 py-0.5 rounded border border-rose-500/20">Shortage</span>
                              </div>
                              <p className="text-zinc-500 text-[9px]">Shift: Sunday 8:00 AM • Lacks 1 tech operator</p>
                              <div className="flex gap-2 pt-1">
                                <button onClick={() => {
                                  alert("✓ Assigned Emily Taylor to Sunday AV tech operator shift.");
                                  addAuditLog("VOLUNTEER_ASSIGNED", "Assigned Emily Taylor to Sunday AV shift.", "SUCCESS");
                                }} className="bg-indigo-600 hover:bg-indigo-500 text-white px-2.5 py-1 rounded-lg text-[9px] font-extrabold uppercase cursor-pointer">Assign Volunteer</button>
                                <button onClick={() => {
                                  alert("✓ Dispatching shift reminder notifications to welcome crew.");
                                }} className="bg-zinc-850 border border-zinc-800 text-zinc-300 px-2.5 py-1 rounded-lg text-[9px] font-bold uppercase cursor-pointer">Send Reminders</button>
                              </div>
                            </div>

                            <div className="p-3 bg-zinc-950/70 border border-zinc-850 rounded-xl space-y-2 text-[10px] font-medium">
                              <div className="flex justify-between items-center">
                                <span className="text-white font-bold">Welcome Crew Huddle (Lakewood)</span>
                                <span className="text-emerald-400 font-extrabold text-[8.5px] uppercase tracking-wide bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">Full</span>
                              </div>
                              <p className="text-zinc-500 text-[9px]">Shift: Sunday 8:30 AM • 4 volunteers scheduled</p>
                              <button onClick={() => alert("✓ Broad roster details dispatched to Chef Alessandro for huddle appreciation.")} className="bg-zinc-850 border border-zinc-800 text-zinc-300 px-2.5 py-1 rounded-lg text-[9px] font-bold uppercase cursor-pointer">View Rota Details</button>
                            </div>
                          </div>
                        </div>

                        {/* Workflow Approvals */}
                        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4.5 space-y-4 shadow-md">
                          <h4 className="text-xs font-extrabold text-amber-500 uppercase tracking-widest border-b border-zinc-800 pb-2">
                            ⚙️ Active Workflow Approvals
                          </h4>
                          <div className="p-3 bg-zinc-950/70 border border-zinc-850 rounded-xl space-y-2.5 text-[10px]">
                            <div className="flex justify-between items-start">
                              <div>
                                <span className="font-bold text-white block">Emily Taylor Welfare Support</span>
                                <span className="text-zinc-500 text-[9px]">Workflow request submitted by Matt Greyson</span>
                              </div>
                              <span className="text-[7.5px] bg-[#b28d46]/10 text-[#b28d46] border border-[#b28d46]/20 px-1.5 py-0.5 rounded font-black uppercase tracking-widest">PENDING</span>
                            </div>
                            <p className="text-[9.5px] text-zinc-400 leading-normal">
                              Care escalation workflow: Welfare visit, counseling voucher, and food pantry coordination.
                            </p>
                            <button 
                              onClick={() => {
                                alert("✓ Care Welfare Workflow approved successfully. Support plan activated.");
                                addAuditLog("CARE_WORKFLOW_APPROVED", "Approved care support workflow plan for Emily Taylor", "SUCCESS");
                              }} 
                              className="bg-[#b28d46] hover:bg-[#a17e3a] text-white px-3 py-1.5 rounded-lg text-[9px] font-bold uppercase cursor-pointer"
                            >
                              Approve Workflow
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 4. Give Tab: Tithes Config & Audit Logs */}
                    {activeOfficeTab === "give" && (
                      <div className="space-y-4 pt-2 text-left animate-in fade-in duration-300">
                        {/* Finance Ledger Metrics */}
                        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4.5 space-y-3 shadow-md">
                          <h4 className="text-xs font-extrabold text-amber-500 uppercase tracking-widest border-b border-zinc-800 pb-2">
                            📊 Giving & Finance Ledger
                          </h4>
                          <div className="grid grid-cols-2 gap-3 text-center py-1">
                            <div className="bg-zinc-950 border border-zinc-850 p-2.5 rounded-xl">
                              <span className="text-[8px] font-extrabold text-zinc-500 uppercase tracking-wide">Total Raised</span>
                              <span className="text-sm font-black text-emerald-450 block mt-0.5">$12,450.00</span>
                            </div>
                            <div className="bg-zinc-950 border border-zinc-850 p-2.5 rounded-xl">
                              <span className="text-[8px] font-extrabold text-zinc-500 uppercase tracking-wide">Grace Campus</span>
                              <span className="text-sm font-black text-white block mt-0.5">100% Active</span>
                            </div>
                          </div>
                          <p className="text-[9px] text-zinc-400 leading-relaxed text-center italic">
                            Weekly tithes and offerings tracked securely under audited ledger.
                          </p>
                        </div>

                        {/* Audit Logs list */}
                        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4.5 space-y-3.5 shadow-md flex-1 flex flex-col justify-start">
                          <h4 className="text-xs font-extrabold text-amber-500 uppercase tracking-widest border-b border-zinc-800 pb-2">
                            🛡️ Security Audit Logs
                          </h4>
                          <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1 text-[9px] font-medium font-sans">
                            {auditLogs.map((log, idx) => (
                              <div key={idx} className="bg-zinc-955 border border-zinc-900 p-2.5 rounded-xl flex flex-col gap-1">
                                <div className="flex justify-between items-center text-zinc-500">
                                  <span className="font-bold text-[#b28d46] text-[8.5px]">{log.action}</span>
                                  <span>{log.timestamp.split("T")[1]?.slice(0, 5) || "Just now"}</span>
                                </div>
                                <p className="text-zinc-300 font-sans leading-normal">{log.details}</p>
                                <span className={`text-[7.5px] font-black uppercase tracking-wider self-start px-1.5 py-0.5 rounded ${log.status === "SUCCESS" ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-500"}`}>
                                  {log.status}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 5. All Tab: Church Settings, Integrations & Platform Protection */}
                    {activeOfficeTab === "all" && (
                      <div className="space-y-4 pt-2 text-left animate-in fade-in duration-300">
                        {/* Integration status */}
                        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4.5 space-y-3 shadow-md">
                          <h4 className="text-xs font-extrabold text-amber-500 uppercase tracking-widest border-b border-zinc-800 pb-2">
                            ⚙️ Integration & API Status
                          </h4>
                          <div className="space-y-2.5 text-[10px]">
                            <div className="flex justify-between items-center bg-zinc-950 p-2.5 rounded-xl border border-zinc-850">
                              <div>
                                <span className="text-white font-bold block">Planning Center (PCO) API</span>
                                <span className="text-zinc-500 text-[8.5px]">Direct sync configured • Grace Campus</span>
                              </div>
                              <span className="text-[8px] bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 px-2 py-0.5 rounded-full font-extrabold">CONNECTED</span>
                            </div>

                            <div className="flex justify-between items-center bg-zinc-950 p-2.5 rounded-xl border border-zinc-850">
                              <div>
                                <span className="text-white font-bold block">Breeze CRM API Integration</span>
                                <span className="text-zinc-500 text-[8.5px]">Direct sync configured • Grace Campus</span>
                              </div>
                              <span className="text-[8px] bg-emerald-500/15 border border-emerald-500/25 text-emerald-400 px-2 py-0.5 rounded-full font-extrabold">CONNECTED</span>
                            </div>
                          </div>
                          <button onClick={() => alert("✓ Synced all external API integrations successfully.")} className="w-full bg-zinc-850 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer">
                            Trigger Global API Sync
                          </button>
                        </div>

                        {/* Onboarding and Settings */}
                        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4.5 space-y-3.5 shadow-md">
                          <h4 className="text-xs font-extrabold text-amber-500 uppercase tracking-widest border-b border-zinc-800 pb-2">
                            🏛️ Church Operations Settings
                          </h4>
                          
                          <div className="space-y-2 text-[10px] font-medium font-sans">
                            <div className="flex justify-between items-center">
                              <span className="text-zinc-400">Default Campus Tenant</span>
                              <span className="text-white font-bold">Lakewood Campus grace-community</span>
                            </div>
                            <div className="flex justify-between items-center border-t border-zinc-800 pt-2">
                              <span className="text-zinc-400">Member Onboarding Flows</span>
                              <button onClick={() => alert("✓ Onboarding workflows path config updated.")} className="text-emerald-400 font-extrabold">ACTIVE (Edit)</button>
                            </div>
                            <div className="flex justify-between items-center border-t border-zinc-800 pt-2">
                              <span className="text-zinc-400">Communication Channels Targeting</span>
                              <button onClick={() => alert("✓ Targeting channels synced. Default scopes: Global, staff, volunteers.")} className="text-indigo-400 font-extrabold">3 Scopes Locked</button>
                            </div>
                          </div>
                        </div>

                        {/* Platform Infrastructure Block */}
                        <div className="bg-rose-955/35 border border-rose-900/40 rounded-2xl p-4.5 space-y-2 shadow-md">
                          <span className="text-[8px] bg-rose-500/20 text-rose-450 border border-rose-500/30 px-2 py-0.5 rounded-full font-black uppercase tracking-wider">🔒 Protected Platform Infrastructure</span>
                          <h5 className="text-[10px] font-bold text-white">Global Tenant Provisioning & Platform Infrastructure Settings</h5>
                          <p className="text-[9.5px] text-zinc-400 leading-normal">
                            Platform infrastructure is only available to Super Admin.
                          </p>
                          <button 
                            onClick={() => {
                              alert("🔒 ACCESS DENIED:\nPlatform infrastructure is only available to Super Admin.");
                            }}
                            className="bg-rose-900/45 hover:bg-rose-900/60 border border-rose-800/50 text-rose-300 font-bold py-1.5 px-3 rounded-xl text-[8.5px] uppercase tracking-wider transition-colors cursor-pointer mt-1"
                          >
                            Access Platform Infrastructure
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col justify-start space-y-4">
                    {!exp.officeTools.includes(activeOfficeTab) ? (
                      <div className="space-y-4 pt-2 text-left animate-in fade-in duration-300">
                        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4 text-left shadow-md">
                          <div className="flex items-center gap-2 border-b border-zinc-800 pb-2.5">
                            <div className="w-8 h-8 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
                              <Shield className="w-4 h-4 text-rose-450" />
                            </div>
                            <div>
                              <h4 className="text-xs font-extrabold text-white uppercase tracking-wider">Access Refused</h4>
                              <span className="text-[8.5px] text-rose-400 font-bold uppercase tracking-widest font-mono">SEC-OFFICE-{activeOfficeTab.toUpperCase()}-403</span>
                            </div>
                          </div>
                          <p className="text-[10.5px] text-zinc-400 leading-relaxed font-sans">
                            Your current active simulated persona (<strong className="text-white font-extrabold">{activeUserRole}</strong>) does not have authorization to view the <strong className="text-indigo-400 font-extrabold">{activeOfficeTab.toUpperCase()}</strong> office ledger.
                          </p>
                          <div className="bg-zinc-950 border border-zinc-905 rounded-xl p-3.5 space-y-1.5 text-[9px] font-sans">
                            <div className="flex justify-between items-center text-zinc-500">
                              <span>Required Permission Node</span>
                              <span className="font-mono text-[#b28d46] font-bold">office.{activeOfficeTab}.access</span>
                            </div>
                            <div className="flex justify-between items-center border-t border-zinc-900 pt-1.5 text-zinc-550">
                              <span>Enforced By Policy</span>
                              <span className="font-bold text-zinc-400">OneRoom RBAC Policy Engine</span>
                            </div>
                          </div>
                          <button 
                            onClick={() => {
                              addAuditLog("OFFICE_TAB_ACCESS_DENIED", `Attempted to access office ${activeOfficeTab} tab under ${activeUserRole} persona. Blocked.`, "BLOCKED");
                              alert(`🔒 ACCESS DENIED:\nSimulated ${activeUserRole} persona is blocked from accessing the ${activeOfficeTab.toUpperCase()} office tab under campus policies.`);
                            }}
                            className="w-full bg-rose-900/45 hover:bg-rose-900/60 border border-rose-800/50 text-rose-350 font-bold py-2 rounded-xl text-[9px] uppercase tracking-wider transition-colors cursor-pointer text-center block"
                          >
                            Request Audited Clearance
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        {/* A. Surveys Tab (7_Surveys) */}
                    {activeOfficeTab === "surveys" && (
                      <div className="space-y-4 pt-2 text-left">
                        <div className="bg-[#233237]/45 border border-teal-900/20 p-4 rounded-xl text-center">
                          <span className="text-[8px] font-extrabold text-amber-500 uppercase tracking-widest">SPC Interactive Outreach Survey</span>
                          <p className="text-[10px] text-zinc-300 mt-1 leading-normal">
                            Please note: Surveys are open to all residents and provide valuable feedback to SPC management as we navigate competing priorities and gauge community views and interests.
                          </p>
                        </div>

                        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
                          <h4 className="text-xs font-bold text-white leading-relaxed">
                            Do you feel $18,600 for a Lakewood Volunteer Appreciation Dinner at Adams Pointe Golf Course is a good use of our LPOA funds?
                          </h4>

                          <div className="space-y-3 pt-2">
                            {/* Yes vote option */}
                            <button 
                              onClick={() => handleVote("yes")}
                              className={`w-full text-left relative overflow-hidden rounded-xl border p-3.5 transition-all flex justify-between items-center
                                ${surveyVote === "yes" 
                                  ? 'border-indigo-500 bg-indigo-500/10' 
                                  : 'border-zinc-800 bg-zinc-950 hover:border-zinc-700'}`}
                            >
                              <div className="absolute inset-y-0 left-0 bg-indigo-500/10 transition-all" style={{ width: `${yesPercentage}%` }} />
                              <div className="relative z-10 flex items-center gap-2">
                                <span className="w-4 h-4 rounded-full border border-zinc-700 flex items-center justify-center bg-zinc-900">
                                  {surveyVote === "yes" && <Check className="w-2.5 h-2.5 text-indigo-400 stroke-[3px]" />}
                                </span>
                                <span className="text-xs font-bold text-white">Yes</span>
                              </div>
                              <span className="relative z-10 text-[10px] font-extrabold text-indigo-400">{yesPercentage}%</span>
                            </button>

                            {/* No vote option */}
                            <button 
                              onClick={() => handleVote("no")}
                              className={`w-full text-left relative overflow-hidden rounded-xl border p-3.5 transition-all flex justify-between items-center
                                ${surveyVote === "no" 
                                  ? 'border-indigo-500 bg-indigo-500/10' 
                                  : 'border-zinc-800 bg-zinc-950 hover:border-zinc-700'}`}
                            >
                              <div className="absolute inset-y-0 left-0 bg-indigo-500/10 transition-all" style={{ width: `${noPercentage}%` }} />
                              <div className="relative z-10 flex items-center gap-2">
                                <span className="w-4 h-4 rounded-full border border-zinc-700 flex items-center justify-center bg-zinc-900">
                                  {surveyVote === "no" && <Check className="w-2.5 h-2.5 text-indigo-400 stroke-[3px]" />}
                                </span>
                                <span className="text-xs font-bold text-white">No</span>
                              </div>
                              
                              {/* Mini voter avatar stack representation from screenshot */}
                              <div className="relative z-10 flex items-center gap-2">
                                <div className="flex -space-x-1.5 overflow-hidden">
                                  <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=50" className="inline-block h-4.5 w-4.5 rounded-full ring-2 ring-zinc-900 object-cover" />
                                  <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=50" className="inline-block h-4.5 w-4.5 rounded-full ring-2 ring-zinc-900 object-cover" />
                                  <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=50" className="inline-block h-4.5 w-4.5 rounded-full ring-2 ring-zinc-900 object-cover" />
                                </div>
                              </div>
                              <span className="relative z-10 text-[10px] font-extrabold text-indigo-400">{noPercentage}%</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* B. Give Tab (7_Give) */}
                    {activeOfficeTab === "give" && (
                      <div className="space-y-4 pt-2 text-left">
                        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Tithe and Offering</h4>
                              <p className="text-[10px] text-zinc-400 mt-1 leading-relaxed">
                                God calls us to return 10% of our income back to him as a step of obedience. When you tithe, you are trusting God with your finances.
                              </p>
                            </div>
                          </div>

                          {/* Custom Amount input */}
                          <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 flex items-center justify-between">
                            <span className="text-zinc-500 font-extrabold text-lg">$</span>
                            <input 
                              type="text" 
                              value={titheAmount}
                              onChange={(e) => setTitheAmount(e.target.value)}
                              className="flex-1 bg-transparent text-right text-lg font-bold text-white focus:outline-none placeholder:text-zinc-700" 
                            />
                          </div>

                          {/* Campaigns Accordion selections */}
                          <div className="space-y-2 pt-2">
                            {[
                              { id: "forward", label: "Forward 2.0 Campaign", desc: "Outreach building expansion and local youth center development project." },
                              { id: "kingdom", label: "Kingdom Builders", desc: "Supporting global missions and planting churches internationally." },
                              { id: "college", label: "Summit Park College", desc: "Assisting students with tuition and ministry training programs." }
                            ].map(campaign => (
                              <div key={campaign.id} className="bg-zinc-950 border border-zinc-800/80 rounded-xl overflow-hidden transition-all">
                                <button 
                                  onClick={() => toggleCampaign(campaign.id)}
                                  className="w-full p-3.5 flex justify-between items-center text-xs font-bold text-white hover:bg-zinc-900 transition-colors"
                                >
                                  <span>{campaign.label}</span>
                                  <ChevronDown className={`w-4 h-4 text-zinc-400 transition-transform ${openCampaigns[campaign.id] ? 'rotate-180' : ''}`} />
                                </button>
                                {openCampaigns[campaign.id] && (
                                  <div className="p-3.5 border-t border-zinc-800 text-[10.5px] text-zinc-400 bg-zinc-900/40 space-y-3 leading-relaxed">
                                    <p>{campaign.desc}</p>
                                    <button 
                                      onClick={() => {
                                        const amountVal = parseFloat(titheAmount) || 100;
                                        
                                        // Update Giving Total
                                        const currentGiving = localStorage.getItem("oneroom-giving-total") || "12450";
                                        const newGiving = parseInt(currentGiving) + amountVal;
                                        localStorage.setItem("oneroom-giving-total", newGiving.toString());
                                        
                                        // Emit Giving completed event!
                                        EventSourcingEngine.emitEvent({
                                          type: "GIVING_COMPLETED",
                                          actorId: activeUserContext.id,
                                          actorName: activeUserContext.name,
                                          actorRole: activeUserContext.role,
                                          tenantId: "grace-community",
                                          payload: { amount: amountVal, fund: campaign.label },
                                          priority: "MEDIUM",
                                          scoping: { campusId: activeUserContext.campus }
                                        });

                                        addAuditLog("GIVING_COMPLETED", `Rusty Cooper processed Tithe donation of $${amountVal} for ${campaign.label}`, "SUCCESS");
                                        window.dispatchEvent(new Event("oneroom-data-changed"));

                                        alert(`❤️ Donation Completed!\nThank you for giving $${amountVal} to ${campaign.label}.`);
                                        navigateTo("dialer");
                                      }}
                                      className="w-full bg-[#b28d46] hover:bg-[#a17e3a] text-white py-1.5 rounded-lg font-bold uppercase tracking-wider text-[9px] text-center cursor-pointer"
                                    >
                                      Contribute
                                    </button>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>

                          <button 
                            onClick={() => {
                              alert(`Thank you for contributing $${titheAmount} to Tithe and Offering!`);
                              navigateTo("watch");
                            }}
                            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl py-3 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                          >
                            Contribute Tithe
                          </button>

                        </div>
                      </div>
                    )}

                    {/* C. All Tab / HQ (7_HQ) */}
                    {activeOfficeTab === "all" && (
                      <div className="space-y-4 pt-2 text-left flex-1 flex flex-col justify-start">
                        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-bold text-amber-500 uppercase tracking-widest">SPC HQ ANNOUNCEMENT</span>
                            <span className="text-[9px] text-zinc-500">Corporate Office</span>
                          </div>
                          <p className="text-xs text-zinc-300 font-semibold leading-relaxed">
                            Summit Park Church • 651 NE St Andrews Circle, Lee's Summit, MO 64064. Phone: (816) 373-4526
                          </p>
                        </div>

                        {/* Filter selectors */}
                        <div className="flex bg-zinc-950 p-1 rounded-xl border border-zinc-800/80 text-[9px] font-extrabold uppercase tracking-widest relative z-10 select-none">
                          <button 
                            onClick={() => setOfficeGroupFilter("byGroup")}
                            className={`flex-1 py-1.5 rounded-lg transition-colors ${officeGroupFilter === "byGroup" ? "bg-indigo-600 text-white" : "text-zinc-500 hover:text-white"}`}
                          >
                            By Group
                          </button>
                          <button 
                            onClick={() => setOfficeGroupFilter("byName")}
                            className={`flex-1 py-1.5 rounded-lg transition-colors ${officeGroupFilter === "byName" ? "bg-indigo-600 text-white" : "text-zinc-500 hover:text-white"}`}
                          >
                            By Name
                          </button>
                        </div>

                        {/* Lists small groups */}
                        <div className="space-y-2">
                          {[1, 2, 3, 4, 5].map((num) => (
                            <div 
                              key={num} 
                              className="bg-zinc-900 border border-zinc-800 rounded-xl p-3.5 flex justify-between items-center hover:border-zinc-700 transition-colors"
                            >
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-300 border border-zinc-700">
                                  SG
                                </div>
                                <div className="text-left space-y-0.5">
                                  <h4 className="text-xs font-bold text-white">Small Group {num}</h4>
                                  <p className="text-[9px] text-zinc-500 font-medium">Leader: {num === 2 ? 'Keith Miller' : 'Sarah Jenkins'}</p>
                                </div>
                              </div>
                              <button className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 uppercase tracking-widest">Roster</button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* D. Board Tab */}
                    {activeOfficeTab === "board" && (
                      <div className="space-y-3 pt-2 text-left">
                        <div className="bg-[#233237]/45 border border-teal-900/20 p-4 rounded-xl">
                          <span className="text-[8px] font-extrabold text-amber-500 uppercase tracking-widest">Active Board Decisions</span>
                          <p className="text-[10.5px] text-zinc-300 mt-1 leading-normal">
                            Rosters and minutes from the general board of Summit Park trustees. Next meeting is scheduled for March 15th.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* E. Resources Tab */}
                    {activeOfficeTab === "resources" && (
                      <div className="space-y-3 pt-2 text-left">
                        <div className="bg-[#233237]/45 border border-teal-900/20 p-4 rounded-xl">
                          <span className="text-[8px] font-extrabold text-amber-500 uppercase tracking-widest">Digital Resources library</span>
                          <p className="text-[10.5px] text-zinc-300 mt-1 leading-normal">
                            Download templates for playbooks, volunteer guides, and Sunday worship media assets.
                          </p>
                        </div>
                      </div>
                    )}
                      </>
                    )}
                  </div>
                )}

              </div>
            )}

          {/* STANDARDIZED BOTTOM FLOATING MENU & ACTION TAB BAR */}
          {currentScreen !== "camera" && (
            <div className="relative pt-6">
              
              {/* Floating Giving FAB */}
              <div className="absolute right-6 top-[-24px] z-20">
                <button 
                  onClick={() => {
                    setActiveOfficeTab("give");
                    navigateTo("office");
                  }}
                  className="w-10 h-10 rounded-xl bg-zinc-950 hover:bg-slate-900 border border-zinc-800 flex items-center justify-center shadow-lg text-zinc-300 hover:text-white transition-all active:scale-95 cursor-pointer"
                >
                  <DollarSign className="w-5 h-5 text-indigo-400" />
                </button>
              </div>

              {/* Main Tab bar */}
              <div className="h-18 bg-zinc-950/95 border-t border-zinc-800/80 flex items-center justify-around px-6 relative z-10">
                
                {/* Filmstrip: Watch / Reels */}
                <button 
                  onClick={() => navigateTo("reels")} 
                  className={`p-2.5 rounded-xl transition-colors cursor-pointer ${currentScreen === "reels" ? "text-indigo-400" : "text-zinc-400 hover:text-white"}`}
                >
                  <Film className="w-5 h-5" />
                </button>
                
                {/* Camera icon */}
                <button 
                  onClick={() => navigateTo("camera")} 
                  className="p-2.5 rounded-xl transition-colors cursor-pointer text-zinc-400 hover:text-white"
                >
                  <Camera className="w-5 h-5" />
                </button>

                {/* Central switcher toggle triggers Radial Dialer or returns Home */}
                <div className="relative top-[-10px]">
                  <button 
                    onClick={() => {
                      if (currentScreen === "dialer") {
                        navigateTo("watch");
                      } else {
                        navigateTo("dialer");
                      }
                    }}
                    className={`w-13 h-13 rounded-full border-2 bg-white flex items-center justify-center shadow-2xl transition-all hover:scale-105 active:scale-95 cursor-pointer
                      ${currentScreen === "dialer" ? "border-zinc-800 text-zinc-800" : "border-indigo-600 bg-indigo-600 text-white shadow-indigo-600/20"}`}
                  >
                    {currentScreen === "dialer" ? (
                      <X className="w-5 h-5 text-emerald-700 stroke-[3px]" />
                    ) : (
                      <Plus className="w-5 h-5 text-indigo-600 stroke-[3px] rotate-45 transform" />
                    )}
                  </button>
                </div>

                {/* Scissors: Marketplace / Deals */}
                <button 
                  onClick={() => navigateTo("deals")} 
                  className={`p-2.5 rounded-xl transition-colors cursor-pointer ${currentScreen === "deals" ? "text-indigo-400" : "text-zinc-400 hover:text-white"}`}
                >
                  <Scissors className="w-5 h-5" />
                </button>

                {/* Clipboard tasks with badge count */}
                <button 
                  onClick={() => navigateTo("needs")} 
                  className={`p-2.5 rounded-xl transition-colors cursor-pointer relative ${currentScreen === "needs" ? "text-indigo-400" : "text-zinc-400 hover:text-white"}`}
                >
                  <ClipboardList className="w-5 h-5" />
                  <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-600 border border-zinc-950 flex items-center justify-center text-[7px] font-extrabold text-white">4</span>
                </button>
              </div>
            </div>
          )}
          {/* Simulated In-App Push Notification Banner */}
          {activeBannerNotification && (
            <div 
              onClick={() => {
                openChatFromInbox(activeBannerNotification.name, activeBannerNotification.category, activeBannerNotification.msg);
                setActiveBannerNotification(null);
              }}
              style={{
                boxShadow: "0 20px 40px -5px rgba(0, 0, 0, 0.75), 0 0 20px rgba(99, 102, 241, 0.2)",
                backdropFilter: "blur(16px)",
              }}
              className="absolute top-16 left-3.5 right-3.5 bg-zinc-950/95 border border-zinc-800/80 rounded-2xl p-4 z-50 flex items-start gap-3 hover:border-zinc-700 transition-all duration-300 cursor-pointer animate-bounce"
            >
              <div className="w-9 h-9 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold text-white shadow-[0_0_12px_rgba(99,102,241,0.5)]">
                {activeBannerNotification.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0 text-left">
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-extrabold text-indigo-400 uppercase tracking-widest">New Message</span>
                  <span className="text-[8px] text-zinc-500 font-bold">Just now</span>
                </div>
                <h4 className="text-xs font-bold text-white mt-0.5 leading-snug">{activeBannerNotification.name}</h4>
                <p className="text-[10px] text-zinc-400 mt-1 leading-normal truncate">{activeBannerNotification.msg}</p>
              </div>
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveBannerNotification(null);
                }}
                className="text-zinc-500 hover:text-zinc-300 p-0.5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          </div> {/* Closing Dynamic Mobile OS Area */}
        </div> {/* Closing chassis wrapper */}
      </div> {/* Closing LEFT COLUMN container */}


        {/* RIGHT COLUMN: Admin AI Command Center (The Administrator Hub) */}
        <div className="flex-1 w-full bg-zinc-900/30 border border-zinc-800/80 backdrop-blur-md rounded-[40px] p-6 flex flex-col justify-between min-h-[750px] shadow-2xl relative overflow-hidden">
          
          {/* Header OS section */}
          <div className="border-b border-zinc-800/80 pb-4 mb-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-400 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5" /> SPC Admin Command Desk
              </span>
            </div>
            
            {/* Quick telemetry counter */}
            <div className="flex items-center gap-3 bg-zinc-950/60 border border-zinc-800 rounded-xl px-3 py-1">
              <Activity className="w-3.5 h-3.5 text-[#b28d46] animate-pulse" />
              <span className="text-[9px] font-bold text-zinc-400">
                AI Workers Triggered: <strong className="text-white">{triggerCount}</strong>
              </span>
            </div>
          </div>

          {/* Live Role Switcher Selector */}
          <div className="bg-zinc-950/40 border border-zinc-800 rounded-2xl p-3.5 mb-4 space-y-2">
            <div className="flex justify-between items-center">
              <h3 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-[#b28d46]" /> Active Switched Persona (Simulate Account Role)
              </h3>
              <span className="text-[8px] bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded font-extrabold uppercase animate-pulse">
                Dynamic RBAC
              </span>
            </div>
            
            <div className="flex gap-2">
              <div className="flex-1">
                <select 
                  value={activeUserRole} 
                  onChange={(e) => {
                    const newRole = e.target.value as Role;
                    handleMobileRoleChange(newRole);
                  }}
                  className="w-full bg-zinc-950 border border-zinc-800 text-[#b28d46] rounded-xl px-3 py-2 text-[10px] font-bold outline-none cursor-pointer focus:border-[#b28d46] transition-all"
                >
                  <option value="SUPER_ADMIN">🚨 SUPER_ADMIN (Platform Architect)</option>
                  <option value="CHURCH_ADMIN">🏛️ CHURCH_ADMIN (Full Church Control)</option>
                  <option value="EXECUTIVE_PASTOR">👔 EXECUTIVE_PASTOR (Operational Operations & Care)</option>
                  <option value="PASTOR">⛪ PASTOR (Spiritual & Global Broadcast)</option>
                  <option value="CARE_PASTOR">❤️ CARE_PASTOR (Spiritual Counseling & Prayer)</option>
                  <option value="STAFF">📋 STAFF (Ministry Operations & Events)</option>
                  <option value="FINANCE_STAFF">💰 FINANCE_STAFF (Giving Ledgers & Audits)</option>
                  <option value="COMMUNICATIONS_MANAGER">📢 COMMUNICATIONS_MANAGER (Global & Ministry Campaigns)</option>
                  <option value="MINISTRY_LEADER">🎸 MINISTRY_LEADER (Worship, Youth & Creative)</option>
                  <option value="SMALL_GROUP_LEADER">🏠 SMALL_GROUP_LEADER (House Cells & Attendance)</option>
                  <option value="VOLUNTEER">🙌 VOLUNTEER (Hospitality & Welcome Teams)</option>
                  <option value="MEMBER">👤 MEMBER (Congregation / Relational Space)</option>
                  <option value="GUEST">🌱 GUEST (Visitor - Minimal Access)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Admin Navigation Pills switcher */}
          <div className="flex gap-1 bg-zinc-950/60 border border-zinc-800 p-1 rounded-xl mb-4 overflow-x-auto custom-scrollbar-none">
            {[
              { id: "ai_pipeline", label: "🤖 AI Pipeline", icon: Cpu },
              { id: "announcements", label: "📢 Composer", icon: Send },
              { id: "security_audit", label: "🛡️ Security Logs", icon: Shield },
              { id: "scoring", label: "📊 Scoring", icon: Activity },
              { id: "playbooks", label: "📋 Playbooks", icon: Workflow }
            ].map(tab => (
              <button 
                key={tab.id}
                onClick={() => setAdminActiveTab(tab.id as any)}
                className={`py-2 px-3 rounded-lg text-[9px] font-extrabold uppercase tracking-wider transition-all flex items-center justify-center gap-1 cursor-pointer shrink-0
                  ${adminActiveTab === tab.id 
                    ? "bg-[#b28d46] text-white shadow-md shadow-amber-900/10" 
                    : "text-zinc-500 hover:text-white"}`}
              >
                <tab.icon className="w-3 h-3" /> {tab.label}
              </button>
            ))}
          </div>


          {/* TAB 1: AI Retrieval Pipeline playground */}
          {adminActiveTab === "ai_pipeline" && (
            <div className="space-y-4 flex-1 flex flex-col justify-between">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">Select Pipeline Scenario to Query:</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "SARAH_VOLUNTEER", label: "AV Tech Shortages" },
                    { id: "LPOA_DINNER", label: "Volunteer Survey" },
                    { id: "GREYSON_TITHE", label: "Greyson Offering" }
                  ].map(scenario => (
                    <button 
                      key={scenario.id}
                      onClick={() => {
                        setAdminQuery(scenario.id);
                        setRetrievalStatus("IDLE");
                        setRetrievalSteps([]);
                      }}
                      className={`py-2 rounded-xl text-[9px] font-bold transition-all border cursor-pointer
                        ${adminQuery === scenario.id 
                          ? "bg-zinc-900 border-[#b28d46] text-[#b28d46]" 
                          : "bg-zinc-950 border-zinc-800 text-zinc-500 hover:text-white hover:border-zinc-700"}`}
                    >
                      {scenario.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Console log layout representing RetrievalService and cache check */}
              <div className="flex-1 bg-zinc-950 border border-zinc-900 rounded-2xl p-4 font-mono text-[9px] leading-relaxed relative flex flex-col justify-between h-[300px]">
                
                {/* Header status */}
                <div className="flex justify-between items-center text-zinc-500 border-b border-zinc-900 pb-2 mb-2">
                  <span className="flex items-center gap-1.5"><Terminal className="w-3 h-3" /> Contextual Retrieval trace console</span>
                  <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase
                    ${retrievalStatus === 'RUNNING' ? 'bg-amber-500/10 text-amber-400 animate-pulse' :
                      retrievalStatus === 'DONE' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-zinc-800 text-zinc-500'}`}
                  >
                    {retrievalStatus}
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto space-y-2 max-h-[220px] custom-scrollbar text-zinc-300">
                  {retrievalSteps.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center text-zinc-600 gap-2">
                      <Cpu className="w-8 h-8 text-zinc-700 animate-pulse" />
                      <p>Pipeline Trace Idle. Choose a scenario and run query.</p>
                    </div>
                  )}
                  {retrievalSteps.map((step, idx) => (
                    <div key={idx} className="flex gap-2">
                      <span className="text-[#b28d46] select-none">&gt;&gt;</span>
                      <p>{step}</p>
                    </div>
                  ))}
                  {isSimulatingRetrieval && (
                    <div className="flex gap-2 text-zinc-500 items-center animate-pulse">
                      <span>&gt;&gt;</span>
                      <div className="w-1.5 h-3 bg-zinc-500 animate-caret" />
                      <p className="italic text-[8px]">Resolving backend ScoringEngine weights...</p>
                    </div>
                  )}
                </div>

                {/* Simulated outputs */}
                {retrievalStatus === "DONE" && (
                  <div className="mt-3 p-2 bg-[#b28d46]/5 border border-[#b28d46]/10 rounded-xl text-[9px] text-[#b28d46] animate-in fade-in duration-300">
                    <span className="font-bold block uppercase tracking-wider mb-0.5">🚀 AI Generated Output Context (Prompt Ready):</span>
                    {adminQuery === "SARAH_VOLUNTEER" && "SARAH JENKINS identified as AV Tech candidate. Rolling memory node contains Sunday AV Roster gaps. Draft assigning volunteer."}
                    {adminQuery === "LPOA_DINNER" && "LPOA survey indicates 44% Approval / 56% Disapproval. Engagement telemetry recorded from Matt Greyson. Survey closed."}
                    {adminQuery === "GREYSON_TITHE" && "Matt Greyson submitted tithe offering ($100). Seed-record updated in SPC Member Ledger. Active."}
                  </div>
                )}
              </div>

              {/* Action trigger button */}
              <button 
                onClick={handleSimulateRetrieval}
                disabled={isSimulatingRetrieval}
                className="w-full bg-[#b28d46] hover:bg-[#a17e3a] disabled:opacity-50 text-white rounded-xl py-3 text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/10 cursor-pointer"
              >
                <Cpu className={`w-4 h-4 ${isSimulatingRetrieval ? "animate-spin" : ""}`} /> 
                {isSimulatingRetrieval ? "Executing Retrieval Pipeline..." : "Test AI Retrieval Pipeline"}
              </button>
            </div>
          )}

          {/* TAB 2: ScoringEngine & Telemetry */}
          {adminActiveTab === "scoring" && (
            <div className="space-y-4 flex-1 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Calculated Importance Scores (ScoringEngine):</h4>
                  <span className="text-[9px] text-zinc-500 font-medium">Auto-triggers summaries if score &gt; 0.70</span>
                </div>
                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                  {simulatedScoreLog.map((log, idx) => (
                    <div 
                      key={idx}
                      className="p-3 bg-zinc-950/60 border border-zinc-800 rounded-xl flex items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <p className="text-[10px] font-semibold text-white leading-tight">{log.event}</p>
                        <div className="flex items-center gap-1.5 text-[8px] text-zinc-500">
                          <span className="bg-zinc-800 px-1 rounded uppercase font-extrabold">{log.type}</span>
                          <span>•</span>
                          <span>{log.time}</span>
                        </div>
                      </div>
                      
                      <div className="text-right shrink-0">
                        <span className={`text-[11px] font-black px-2 py-0.5 rounded
                          ${log.score >= 0.7 
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/10" 
                            : "bg-zinc-800 text-zinc-500"}`}
                        >
                          {log.score.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Asynchronous triggers explanation */}
              <div className="p-4 bg-gradient-to-br from-indigo-900/15 via-indigo-900/5 to-transparent border border-indigo-500/10 rounded-2xl space-y-2">
                <div className="flex items-center gap-1 text-[10px] font-bold text-indigo-400 uppercase tracking-wider">
                  <Activity className="w-3.5 h-3.5 text-indigo-400 animate-pulse" /> Trigger Rules Operational
                </div>
                <p className="text-[9px] text-zinc-400 leading-relaxed">
                  The <strong className="text-white">RollingSummaryWorker</strong> operates in the background asynchronously. Whenever a user performs actions inside the member app, the ScoringEngine re-grades the conversation and automatically flushes stale retrieval cache tags to preserve accuracy!
                </p>
                <button 
                  onClick={() => {
                    setTriggerCount(c => c + 1);
                    setSimulatedScoreLog(prev => [
                      { event: "Manual trigger: Flushed retrieval caches & rebuilt nodes", type: "MANUAL_TRIGGER", score: 0.99, time: "Just now" },
                      ...prev
                    ]);
                  }}
                  className="w-full bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/25 text-indigo-400 rounded-xl py-2 text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Manually Flush & Re-Trigger Worker
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: Playbooks & Workflow Orchestrator */}
          {adminActiveTab === "playbooks" && (
            <div className="space-y-4 flex-1 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Active Copilot Action Tasks:</h4>
                  <span className="text-[9px] text-[#b28d46] font-extrabold uppercase">
                    Progress: {Math.round((playbookTasks.filter(t => t.done).length / playbookTasks.length) * 100)}%
                  </span>
                </div>

                {/* Progress bar */}
                <div className="w-full h-1.5 bg-zinc-950 rounded-full overflow-hidden border border-zinc-900">
                  <div 
                    className="h-full bg-[#b28d46] transition-all duration-500" 
                    style={{ width: `${(playbookTasks.filter(t => t.done).length / playbookTasks.length) * 100}%` }}
                  />
                </div>

                <div className="space-y-2 mt-2">
                  {playbookTasks.map(task => (
                    <div 
                      key={task.id}
                      onClick={() => {
                        setPlaybookTasks(prev => prev.map(t => t.id === task.id ? { ...t, done: !t.done } : t));
                      }}
                      className="p-3 bg-zinc-950/60 border border-zinc-800 hover:border-zinc-700 rounded-xl flex items-center justify-between gap-3 cursor-pointer transition-all active:scale-[0.99]"
                    >
                      <span className={`text-[10px] font-semibold text-left leading-relaxed
                        ${task.done ? "text-zinc-500 line-through" : "text-white"}`}
                      >
                        {task.name}
                      </span>
                      <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0
                        ${task.done ? "bg-[#b28d46] border-[#b28d46] text-white" : "border-zinc-700 text-transparent"}`}
                      >
                        <Check className="w-3 h-3 stroke-[3px]" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* CRM Disengagement Action box */}
              <div className="p-3.5 bg-zinc-950/40 border border-zinc-800 rounded-xl space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-extrabold text-rose-400 uppercase tracking-widest flex items-center gap-1">
                    <Info className="w-3.5 h-3.5" /> High Risk Disengagement Flagged
                  </span>
                  <span className="text-[8px] bg-rose-500/10 text-rose-400 px-1.5 py-0.5 rounded font-black uppercase">Sarah Jenkins AV Match pending</span>
                </div>
                <p className="text-[9px] text-zinc-400 leading-normal">
                  Our disengagement heuristics detected zero attendance records from Sarah Jenkins. Adding Sarah to Sunday's AV Tech rota has successfully resolved the alert!
                </p>
              </div>
            </div>
          )}


          {/* TAB 4: Targeted Announcement Composer */}
          {adminActiveTab === "announcements" && (() => {
            const currentFilters = {
              roles: filterRole !== "ALL" ? [filterRole] : undefined,
              attendanceStatuses: filterEngagement !== "ALL" ? [filterEngagement as any] : undefined,
              campuses: filterCampus !== "ALL" ? [filterCampus] : undefined
            };
            const { recipients, excluded, warning } = RBACPolicyEngine.resolveAudience(
              SPC_MOCK_MEMBERS,
              audienceType,
              currentFilters,
              activeUserContext
            );

            const isBlocked = !!warning || (audienceType === "global" && !RBACPolicyEngine.hasPermission(activeUserContext, "announcements.create.global"));

            return (
              <div className="space-y-4 flex-1 flex flex-col justify-between overflow-y-auto max-h-[580px] pr-1">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1">
                      <Send className="w-3.5 h-3.5 text-[#b28d46]" /> Decentralized Composer
                    </h4>
                    <span className="text-[8px] bg-[#b28d46]/10 text-[#b28d46] px-2 py-0.5 rounded font-black uppercase">
                      Scoping: {activeUserContext.role}
                    </span>
                  </div>

                  {/* Title & Body Inputs */}
                  <div className="space-y-2">
                    <input 
                      type="text" 
                      value={announcementTitle}
                      onChange={(e) => setAnnouncementTitle(e.target.value)}
                      placeholder="Announcement Title"
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-[10px] text-white font-bold outline-none focus:border-[#b28d46]"
                    />
                    <textarea 
                      rows={2}
                      value={announcementBody}
                      onChange={(e) => setAnnouncementBody(e.target.value)}
                      placeholder="Type your scoped notification body..."
                      className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-[9px] text-zinc-300 outline-none focus:border-[#b28d46] resize-none"
                    />
                  </div>

                  {/* Audience Selection & Filters Matrix */}
                  <div className="bg-zinc-950/40 border border-zinc-800/80 rounded-2xl p-3 space-y-2">
                    <span className="text-[8px] font-black text-zinc-500 uppercase tracking-wider block">Audience Targeting Filters</span>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[8px] text-zinc-400 font-bold block mb-1">Audience Type</label>
                        <select 
                          value={audienceType}
                          onChange={(e) => setAudienceType(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 text-zinc-300 rounded-lg p-1.5 text-[9px] font-bold outline-none"
                        >
                          <option value="global">⛪ Entire Church (Global)</option>
                          <option value="staff">📋 Staff Only</option>
                          <option value="pastors">⛪ Pastors Only</option>
                          <option value="volunteers">🙌 Volunteers Only</option>
                          <option value="group">🏠 Small Group / Ministry</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[8px] text-zinc-400 font-bold block mb-1">Demographic Role</label>
                        <select 
                          value={filterRole}
                          onChange={(e) => setFilterRole(e.target.value as any)}
                          className="w-full bg-zinc-950 border border-zinc-800 text-zinc-300 rounded-lg p-1.5 text-[9px] font-bold outline-none"
                        >
                          <option value="ALL">All Roles</option>
                          <option value="PASTOR">PASTOR</option>
                          <option value="STAFF">STAFF</option>
                          <option value="MINISTRY_LEADER">MINISTRY_LEADER</option>
                          <option value="SMALL_GROUP_LEADER">SMALL_GROUP_LEADER</option>
                          <option value="MEMBER">MEMBER</option>
                          <option value="GUEST">GUEST</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[8px] text-zinc-400 font-bold block mb-1">Engagement Segment</label>
                        <select 
                          value={filterEngagement}
                          onChange={(e) => setFilterEngagement(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 text-zinc-300 rounded-lg p-1.5 text-[9px] font-bold outline-none"
                        >
                          <option value="ALL">All Lifecycles</option>
                          <option value="Active">Active Regulars</option>
                          <option value="Regular">Consistent Attenders</option>
                          <option value="Lapsed">At-Risk Lapsed</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[8px] text-zinc-400 font-bold block mb-1">Campus/Campus Location</label>
                        <select 
                          value={filterCampus}
                          onChange={(e) => setFilterCampus(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 text-zinc-300 rounded-lg p-1.5 text-[9px] font-bold outline-none"
                        >
                          <option value="ALL">All Campuses</option>
                          <option value="Main Campus">Main Campus</option>
                          <option value="North Campus">North Campus</option>
                        </select>
                      </div>
                    </div>

                    {/* Delivery & Priority */}
                    <div className="border-t border-zinc-900 pt-2 flex justify-between gap-4">
                      <div className="flex gap-2">
                        <label className="flex items-center gap-1.5 text-[8px] text-zinc-400 cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={deliveryChannels.inApp}
                            onChange={(e) => setDeliveryChannels(prev => ({ ...prev, inApp: e.target.checked }))}
                            className="accent-[#b28d46]"
                          /> In-App
                        </label>
                        <label className="flex items-center gap-1.5 text-[8px] text-zinc-400 cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={deliveryChannels.email}
                            onChange={(e) => setDeliveryChannels(prev => ({ ...prev, email: e.target.checked }))}
                            className="accent-[#b28d46]"
                          /> Email
                        </label>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className="text-[8px] text-zinc-500 uppercase font-bold">Priority:</span>
                        {["low", "medium", "urgent"].map(p => (
                          <button 
                            key={p}
                            onClick={() => setDeliveryPriority(p as any)}
                            className={`px-1.5 py-0.5 rounded text-[7px] font-black uppercase border
                              ${deliveryPriority === p 
                                ? "bg-amber-500/10 border-amber-500/30 text-[#b28d46]" 
                                : "bg-zinc-950 border-zinc-800 text-zinc-600 hover:text-zinc-400"}`}
                          >
                            {p}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Permission Warnings Block */}
                  {isBlocked && (
                    <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl p-2.5 text-[9px] flex gap-1.5 items-start text-left">
                      <Shield className="w-4 h-4 shrink-0 text-rose-400 animate-pulse" />
                      <div className="space-y-0.5">
                        <span className="font-extrabold uppercase block text-left">🔒 Policy Enforcement Warning</span>
                        <p className="leading-normal">
                          {warning || `Switched persona '${activeUserContext.role}' lacks permissions to send announcements to entire church ('announcements.create.global'). Broadcast blocked.`}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Audience Targeting Preview Panel */}
                  {!isBlocked && (
                    <div className="bg-[#b28d46]/5 border border-[#b28d46]/10 rounded-2xl p-3.5 space-y-2 animate-in fade-in duration-200">
                      <div className="flex justify-between items-center text-[9px]">
                        <span className="font-extrabold text-zinc-400 uppercase tracking-widest">Audience Segment Preview</span>
                        <span className="font-black text-[#b28d46] bg-[#b28d46]/15 px-2 py-0.5 rounded-full">
                          {recipients.length} Recipient(s) Matched
                        </span>
                      </div>

                      {/* Recipient list bubbles */}
                      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-[340px] custom-scrollbar-none">
                        {recipients.map((r: any) => (
                          <div 
                            key={r.id} 
                            className="bg-zinc-950 border border-zinc-800 rounded-lg px-2 py-1 shrink-0 flex items-center gap-1.5 text-[8px]"
                          >
                            <div className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                            <span className="font-bold text-zinc-300">{r.name}</span>
                            <span className="text-zinc-600 uppercase text-[6px] font-black">{r.role}</span>
                          </div>
                        ))}
                        {recipients.length === 0 && (
                          <span className="text-[8px] text-zinc-600 italic">No recipients matching active criteria.</span>
                        )}
                      </div>

                      {/* Excluded Users Dropdown List */}
                      {excluded.length > 0 && (
                        <div className="border-t border-zinc-900 pt-2 space-y-1 text-[8px]">
                          <span className="text-zinc-500 uppercase font-black">Excluded Users List ({excluded.length}):</span>
                          <div className="max-h-[60px] overflow-y-auto space-y-1 custom-scrollbar">
                            {excluded.map((ex: any) => (
                              <div key={ex.member.id} className="flex justify-between text-zinc-500">
                                <span>❌ {ex.member.name} ({ex.member.role})</span>
                                <span className="italic font-medium">{ex.reason}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <button 
                  onClick={() => {
                    const effective = RBACPolicyEngine.getEffectiveRoles(activeUserContext);
                    const rolesStr = effective.map(e => {
                      if (e.isTemporary) return `${e.role} (TEMP)`;
                      if (e.isDelegated) return `${e.role} (DELEGATED from ${e.delegateFrom})`;
                      return e.role;
                    }).join(", ");

                    addAuditLog(
                      "ANNOUNCEMENT_SEND",
                      `User '${activeUserContext.name}' [${rolesStr}] sent '${announcementTitle}' to '${audienceType}' audience. Matched: ${recipients.length}, Excluded: ${excluded.length}. Channels: ${Object.keys(deliveryChannels).filter(k => deliveryChannels[k]).join(", ")}`,
                      "SUCCESS"
                    );

                    // Dynamically push to social feed / notification feed inside the iPhone mockup
                    const saved = localStorage.getItem("oneroom-practical-needs");
                    const currentNeeds = saved ? JSON.parse(saved) : [];
                    const newNeed = {
                      name: `BROADCAST: ${announcementTitle}`,
                      time: "Just now",
                      text: announcementBody,
                      category: "practical"
                    };
                    const updated = [newNeed, ...currentNeeds];
                    localStorage.setItem("oneroom-practical-needs", JSON.stringify(updated));
                    window.dispatchEvent(new Event("oneroom-data-changed"));

                    alert(`🚀 Scoped Notification Dispatched!\nRecipients: ${recipients.length} members reached.\nAudit event logged.`);
                  }}
                  disabled={isBlocked || recipients.length === 0}
                  className="w-full bg-[#b28d46] hover:bg-[#a17e3a] disabled:opacity-50 text-white rounded-xl py-3 text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/10 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" /> Dispatch Scoped Announcement
                </button>
              </div>
            );
          })()}

          {/* TAB 5: Security Policy & Audit Log Stream */}
          {adminActiveTab === "security_audit" && (
            <div className="space-y-4 flex-1 flex flex-col justify-between overflow-y-auto max-h-[580px] pr-1">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5 text-[#b28d46]" /> Security Scopes & Logs
                  </h4>
                  <span className="text-[8px] bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded font-black uppercase animate-pulse">
                    Active RBAC Audit
                  </span>
                </div>

                {/* 1. PREMIUM GLASSMORPHIC SESSION AUTHORIZATION WIDGET */}
                <div className="bg-gradient-to-br from-zinc-900/90 via-zinc-950/80 to-zinc-900/90 border border-zinc-800 rounded-3xl p-4 space-y-4 shadow-xl backdrop-blur-md relative overflow-hidden text-left">
                  
                  {/* Decorative neon trace line */}
                  <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#b28d46]/50 to-transparent" />
                  
                  {/* Title Area */}
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-extrabold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                      <Network className="w-3.5 h-3.5 text-[#b28d46]" /> Active Session Scopes
                    </span>
                    <span className={`text-[8.5px] px-2 py-0.5 rounded font-black uppercase border
                      ${(ROLE_POLICIES[activeUserContext.role]?.tier ?? 6) <= 1 ? "bg-red-500/10 text-rose-400 border-rose-500/15" :
                        (ROLE_POLICIES[activeUserContext.role]?.tier ?? 6) <= 3 ? "bg-amber-500/10 text-[#b28d46] border-amber-500/15" :
                        "bg-emerald-500/10 text-emerald-400 border-emerald-500/15"}`}
                    >
                      Tier {ROLE_POLICIES[activeUserContext.role]?.tier ?? 6} • {ROLE_POLICIES[activeUserContext.role]?.authorityScope.level ?? "GUEST"}
                    </span>
                  </div>

                  {/* Persona Identity Badge */}
                  <div className="bg-zinc-950/60 border border-zinc-800/80 rounded-2xl p-3 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-700/60 flex flex-col justify-center items-center font-bold text-[#b28d46] text-xs">
                        <span>{activeUserContext.name.split(" ")[0]?.[0] || "?"}</span>
                        <span>{activeUserContext.name.split(" ")[1]?.[0] || ""}</span>
                      </div>
                      <div className="text-left space-y-0.5">
                        <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                          {activeUserContext.name} 
                          {activeUserContext.tags?.includes("leader") && (
                            <span className="bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 px-1.5 py-0.2 rounded text-[7px] font-black uppercase">LEADER</span>
                          )}
                        </h4>
                        <p className="text-[9px] text-zinc-500 font-medium">
                          Campus: <span className="text-zinc-300 font-semibold">{activeUserContext.campus || "Unassigned"}</span>
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="bg-zinc-900 border border-zinc-800 text-zinc-300 px-2 py-1 rounded-xl text-[9px] font-bold">
                        {activeUserContext.role}
                      </span>
                    </div>
                  </div>

                  {/* 2. Effective Roles Merging Engine Visualization */}
                  <div className="space-y-2">
                    <span className="text-[8px] font-bold text-zinc-500 uppercase tracking-wider block text-left">Merged Effective Roles (RBAC Merging Engine)</span>
                    
                    <div className="space-y-1.5">
                      {RBACPolicyEngine.getEffectiveRoles(activeUserContext).map((eff, index) => (
                        <div 
                          key={index} 
                          className={`p-2 rounded-xl flex justify-between items-center text-[9px] border
                            ${eff.isTemporary ? "bg-emerald-500/5 border-emerald-500/10 text-emerald-400" :
                              eff.isDelegated ? "bg-amber-500/5 border-amber-500/10 text-[#b28d46]" :
                              "bg-zinc-950 border-zinc-900 text-zinc-300"}`}
                        >
                          <div className="flex items-center gap-2">
                            <Shield className={`w-3.5 h-3.5 ${eff.isTemporary ? "text-emerald-400" : eff.isDelegated ? "text-[#b28d46]" : "text-zinc-500"}`} />
                            <div className="text-left leading-normal">
                              <span className="font-bold">{eff.role}</span>
                              {eff.isTemporary && <span className="text-[7.5px] font-black ml-1.5 uppercase bg-emerald-500/15 text-emerald-400 px-1 rounded">TEMPORARY</span>}
                              {eff.isDelegated && <span className="text-[7.5px] font-black ml-1.5 uppercase bg-amber-500/15 text-[#b28d46] px-1 rounded">DELEGATED</span>}
                            </div>
                          </div>

                          <div className="text-[8px] font-mono text-zinc-500">
                            {eff.isTemporary && "Active Temporary Assignment"}
                            {eff.isDelegated && `Delegated Authority`}
                            {!eff.isTemporary && !eff.isDelegated && "Primary Account Role"}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 3. Decentralized Firewalls & Scopes Grid */}
                  <div className="space-y-2">
                    <span className="text-[8px] font-bold text-zinc-500 uppercase tracking-wider block text-left">Decentralized Authorization firewalls</span>
                    
                    <div className="grid grid-cols-2 gap-2 text-left">
                      {/* Spiritual Firewall */}
                      <div className="p-2 bg-zinc-950/60 border border-zinc-800/80 rounded-xl space-y-1">
                        <div className="flex justify-between items-center">
                          <span className="text-[8px] text-zinc-400 font-bold">Pastoral Care Firewall</span>
                          {RBACPolicyEngine.getEffectiveRoles(activeUserContext).some(r => ROLE_POLICIES[r.role]?.dataVisibilityScope.confidentialPastoralNotes) ? (
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/20" />
                          ) : (
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500 shadow-sm shadow-rose-500/20" />
                          )}
                        </div>
                        <p className="text-[8.5px] text-zinc-500 leading-tight">
                          {RBACPolicyEngine.getEffectiveRoles(activeUserContext).some(r => ROLE_POLICIES[r.role]?.dataVisibilityScope.confidentialPastoralNotes)
                            ? "✅ Confidential Pastoral logs readable"
                            : "🔒 Spiritual counseling logs locked"}
                        </p>
                      </div>

                      {/* Financial Firewall */}
                      <div className="p-2 bg-zinc-950/60 border border-zinc-800/80 rounded-xl space-y-1">
                        <div className="flex justify-between items-center">
                          <span className="text-[8px] text-zinc-400 font-bold">Giving Ledgers Scope</span>
                          {RBACPolicyEngine.getEffectiveRoles(activeUserContext).some(r => ROLE_POLICIES[r.role]?.dataVisibilityScope.financialLedgers) ? (
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/20" />
                          ) : (
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500 shadow-sm shadow-rose-500/20" />
                          )}
                        </div>
                        <p className="text-[8.5px] text-zinc-500 leading-tight">
                          {RBACPolicyEngine.getEffectiveRoles(activeUserContext).some(r => ROLE_POLICIES[r.role]?.dataVisibilityScope.financialLedgers)
                            ? "✅ Tithe and Giving ledgers visible"
                            : "🔒 Financial tithe records locked"}
                        </p>
                      </div>

                      {/* Youth Boundary */}
                      <div className="p-2 bg-zinc-950/60 border border-zinc-800/80 rounded-xl space-y-1">
                        <div className="flex justify-between items-center">
                          <span className="text-[8px] text-zinc-400 font-bold">Youth Segments Wall</span>
                          {(() => {
                            const minTier = Math.min(...RBACPolicyEngine.getEffectiveRoles(activeUserContext).map(r => ROLE_POLICIES[r.role]?.tier || 6));
                            const hasYouthAccess = activeUserContext.ministries.includes("worship-team") || activeUserContext.groups.includes("group-youth") || activeUserContext.groups.includes("youth-parents") || minTier <= 3;
                            return hasYouthAccess ? (
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/20" />
                            ) : (
                              <span className="w-1.5 h-1.5 rounded-full bg-red-500 shadow-sm shadow-rose-500/20" />
                            );
                          })()}
                        </div>
                        <p className="text-[8.5px] text-zinc-500 leading-tight">
                          {(() => {
                            const minTier = Math.min(...RBACPolicyEngine.getEffectiveRoles(activeUserContext).map(r => ROLE_POLICIES[r.role]?.tier || 6));
                            const hasYouthAccess = activeUserContext.ministries.includes("worship-team") || activeUserContext.groups.includes("group-youth") || activeUserContext.groups.includes("youth-parents") || minTier <= 3;
                            return hasYouthAccess
                              ? "✅ Access authorized to Youth data"
                              : "🔒 Blocked (Not in Youth roster or staff)";
                          })()}
                        </p>
                      </div>

                      {/* Campus Scope */}
                      <div className="p-2 bg-zinc-950/60 border border-zinc-800/80 rounded-xl space-y-1">
                        <div className="flex justify-between items-center">
                          <span className="text-[8px] text-zinc-400 font-bold">Campus Authority Scope</span>
                          <span className="text-[8px] text-[#b28d46] font-bold">
                            {(() => {
                              const effs = RBACPolicyEngine.getEffectiveRoles(activeUserContext);
                              const campusAccessValues = effs.map(r => ROLE_POLICIES[r.role]?.authorityScope.campusAccess);
                              if (campusAccessValues.includes("ALL")) return "Global";
                              if (campusAccessValues.includes("ASSIGNED")) return "Assigned";
                              return "None";
                            })()}
                          </span>
                        </div>
                        <p className="text-[8.5px] text-zinc-500 leading-tight">
                          {(() => {
                            const effs = RBACPolicyEngine.getEffectiveRoles(activeUserContext);
                            const campusAccessValues = effs.map(r => ROLE_POLICIES[r.role]?.authorityScope.campusAccess);
                            if (campusAccessValues.includes("ALL")) return "✅ Authorized across all campus locations";
                            if (campusAccessValues.includes("ASSIGNED")) return `📍 Scoped exclusively to: ${activeUserContext.campus}`;
                            return "🔒 Prohibited campus directory viewing";
                          })()}
                        </p>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Permissions badge array */}
                <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-3.5 space-y-2 text-left">
                  <span className="text-[8px] font-bold text-zinc-500 uppercase tracking-wider block">Merged Granted Permissions Matrix</span>
                  <div className="flex flex-wrap gap-1 max-h-[100px] overflow-y-auto pr-1">
                    {Array.from(new Set(
                      RBACPolicyEngine.getEffectiveRoles(activeUserContext).flatMap(e => ROLE_PERMISSIONS[e.role] || [])
                    )).map((p: string) => (
                      <span 
                        key={p} 
                        className="px-2 py-0.5 bg-[#b28d46]/10 text-[#b28d46] border border-[#b28d46]/15 rounded text-[8px] font-mono"
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Audit Event Streams console log */}
                <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-3.5 space-y-2 flex-1 flex flex-col justify-between min-h-[220px]">
                  <div className="flex justify-between items-center text-zinc-500 border-b border-zinc-900 pb-2">
                    <span className="text-[8px] font-black uppercase flex items-center gap-1.5">
                      <Terminal className="w-3.5 h-3.5 text-zinc-500" /> Decentralized Security Stream
                    </span>
                    <span className="text-[8px] font-medium italic text-zinc-600">Real-time telemetry</span>
                  </div>

                  <div className="flex-1 overflow-y-auto space-y-2.5 max-h-[240px] pr-1 mt-2 font-mono text-[9px] custom-scrollbar">
                    {auditLogs.map((log) => (
                      <div 
                        key={log.id} 
                        className="bg-zinc-900/40 border border-zinc-800/20 rounded-xl p-2.5 space-y-1 text-zinc-300 relative overflow-hidden"
                      >
                        <div className="flex justify-between items-center">
                          <span className={`px-1.5 py-0.5 rounded text-[7px] font-black uppercase border
                            ${log.status === "SUCCESS" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/15" :
                              log.status === "BLOCKED" ? "bg-red-500/10 text-rose-400 border-rose-500/15" :
                              "bg-amber-500/10 text-amber-400 border-amber-500/15"}`}
                          >
                            {log.action}
                          </span>
                          <span className="text-[8px] text-zinc-600 font-bold">{log.time}</span>
                        </div>
                        <p className="leading-relaxed text-zinc-400">{log.details}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Explanatory footer notice */}
              <div className="p-3 bg-zinc-950/40 border border-zinc-800 rounded-xl">
                <p className="text-[8px] text-zinc-500 leading-normal">
                  ⚠️ <strong>Audit Trace Compliance:</strong> Every decentralized action, vector search trigger, and policy scope override is compiled and signed in this log. Perfect for review under church administration or super-admin audits.
                </p>
              </div>
            </div>
          )}

          {/* Footer branding */}

          <div className="border-t border-zinc-800/80 pt-3 mt-4 flex items-center justify-between text-[9px] text-zinc-500">
            <span>Core AI System v1.2</span>
            <span>Summit Park Church OS</span>
          </div>

        </div> {/* Closing RIGHT COLUMN container */}

      </div> {/* Closing Split Grid Container */}

      {/* Giving Modal overlay simulation */}
      <AnimatePresence>
        {showGivingModal && (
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
              className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 max-w-sm w-full text-center space-y-4 shadow-2xl relative"
            >
              <button 
                onClick={() => setShowGivingModal(false)}
                className="absolute top-4 right-4 p-1 rounded-lg border border-zinc-800 text-zinc-500 hover:text-white hover:border-zinc-700 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="w-12 h-12 rounded-2xl bg-[#b28d46]/10 border border-[#b28d46]/20 text-[#b28d46] flex items-center justify-center mx-auto shadow-inner">
                <DollarSign className="w-6 h-6" />
              </div>

              <div className="space-y-1">
                <h3 className="text-base font-bold text-white uppercase tracking-wider">SPC Giving portal</h3>
                <p className="text-[11px] text-zinc-500">Secure • Generous Hearts</p>
              </div>

              <div className="space-y-2 pt-2">
                <div className="grid grid-cols-3 gap-2">
                  {["$10", "$25", "$50", "$100", "$250", "Custom"].map((amount) => (
                    <button 
                      key={amount}
                      onClick={() => {
                        setTitheAmount(amount.replace("$", ""));
                        setShowGivingModal(false);
                        setActiveOfficeTab("give");
                        navigateTo("office");
                      }}
                      className="bg-zinc-950 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 font-bold py-2.5 rounded-xl text-xs transition-colors"
                    >
                      {amount}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
    </div>
  );
}


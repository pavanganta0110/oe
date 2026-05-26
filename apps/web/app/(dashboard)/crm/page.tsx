"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Users, 
  UserPlus, 
  Download, 
  Search, 
  Filter, 
  Sparkles, 
  Database, 
  CheckCircle2, 
  Loader2, 
  ChevronRight, 
  Trash2,
  Mail,
  Phone,
  Shield,
  Upload,
  ArrowRight,
  TrendingUp,
  AlertTriangle
} from "lucide-react";

interface Member {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  ministries: string[];
  status: "ACTIVE" | "INACTIVE" | "RISK";
  lastActive: string;
  avatar: string;
}

const DEFAULT_MEMBERS: Member[] = [
  {
    id: "mem-1",
    name: "Sarah Jenkins",
    email: "sarah@gracefellowship.org",
    phone: "(512) 555-0192",
    role: "VOLUNTEER_LEADER",
    ministries: ["Worship Team", "Media & Tech Setup"],
    status: "ACTIVE",
    lastActive: "1 hour ago",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150"
  },
  {
    id: "mem-2",
    name: "Alex Pastor",
    email: "alex@gracefellowship.org",
    phone: "(512) 555-0144",
    role: "CHURCH_ADMIN",
    ministries: ["Pastoral Care Team"],
    status: "ACTIVE",
    lastActive: "3 mins ago",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150"
  },
  {
    id: "mem-3",
    name: "Emily Taylor",
    email: "emily@gracefellowship.org",
    phone: "(512) 555-0238",
    role: "MEMBER",
    ministries: ["Welcome & Greeting"],
    status: "RISK",
    lastActive: "15 days ago",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150"
  },
  {
    id: "mem-4",
    name: "David Miller",
    email: "david@miller-family.net",
    phone: "(512) 555-0187",
    role: "MEMBER",
    ministries: ["Kids Ministry"],
    status: "ACTIVE",
    lastActive: "Yesterday",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150"
  },
  {
    id: "mem-5",
    name: "Robert Henderson",
    email: "robert.h@outlook.com",
    phone: "(512) 555-0255",
    role: "MEMBER",
    ministries: [],
    status: "RISK",
    lastActive: "18 days ago",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150"
  }
];

const SEEDED_MEMBERS: Member[] = [
  {
    id: "mem-6",
    name: "Jonathan Edwards",
    email: "jonathan.edwards@pco.com",
    phone: "(616) 555-0399",
    role: "MINISTRY_LEADER",
    ministries: ["Worship Team", "Outreach & Missions"],
    status: "ACTIVE",
    lastActive: "2 hours ago",
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150"
  },
  {
    id: "mem-7",
    name: "Chloe Harrison",
    email: "chloe.h@breeze.org",
    phone: "(616) 555-0421",
    role: "MEMBER",
    ministries: ["Kids Ministry"],
    status: "ACTIVE",
    lastActive: "4 hours ago",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150"
  },
  {
    id: "mem-8",
    name: "Marcus Vance",
    email: "marcus.v@gmail.com",
    phone: "(616) 555-0812",
    role: "MEMBER",
    ministries: [],
    status: "RISK",
    lastActive: "22 days ago",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150"
  }
];

export default function CommunityCrm() {
  const [members, setMembers] = useState<Member[]>(DEFAULT_MEMBERS);
  const [search, setSearch] = useState("");
  const [ministryFilter, setMinistryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [isMigrateOpen, setIsMigrateOpen] = useState(false);
  const [isSeeded, setIsSeeded] = useState(false);

  // Migration Wizard Steps
  const [migrateStep, setMigrateStep] = useState(1);
  const [migrateProvider, setMigrateProvider] = useState<"pco" | "breeze" | "csv" | null>(null);
  const [mappedColumns, setMappedColumns] = useState({
    firstName: "first_name",
    lastName: "last_name",
    email: "email_address",
    phone: "phone_number",
    role: "ministry_role"
  });
  const [importProgress, setImportProgress] = useState(0);
  const [importStatus, setImportStatus] = useState("Establishing secure pipeline...");

  // Load Seed check from LocalStorage
  useEffect(() => {
    const isSeededLocal = localStorage.getItem("oneroomos_seeded_crm");
    if (isSeededLocal) {
      setMembers([...DEFAULT_MEMBERS, ...SEEDED_MEMBERS]);
      setIsSeeded(true);
    }
  }, []);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
  };

  const filteredMembers = members.filter(m => {
    const matchSearch = m.name.toLowerCase().includes(search.toLowerCase()) || 
                        m.email.toLowerCase().includes(search.toLowerCase());
    const matchMinistry = ministryFilter === "all" || m.ministries.includes(ministryFilter);
    const matchStatus = statusFilter === "all" || m.status === statusFilter;
    return matchSearch && matchMinistry && matchStatus;
  });

  const handleStartImport = () => {
    setMigrateStep(3);
    setImportProgress(0);
    
    const steps = [
      { p: 15, msg: "Connecting to Planning Center API endpoint..." },
      { p: 35, msg: "Downloading active church rosters and groups..." },
      { p: 55, msg: "Parsing custom member attributes and phone logs..." },
      { p: 75, msg: "Analyzing volunteer scheduling and matching profiles..." },
      { p: 90, msg: "Running proactive disengagement threat heuristics..." },
      { p: 100, msg: "Import complete! Integrating datasets..." }
    ];

    let currentIdx = 0;
    const interval = setInterval(() => {
      if (currentIdx < steps.length) {
        const currentStep = steps[currentIdx];
        if (currentStep) {
          setImportProgress(currentStep.p);
          setImportStatus(currentStep.msg);
        }
        currentIdx++;
      } else {
        clearInterval(interval);
        // Inject seeded records
        setMembers([...DEFAULT_MEMBERS, ...SEEDED_MEMBERS]);
        localStorage.setItem("oneroomos_seeded_crm", "true");
        setIsSeeded(true);
        setMigrateStep(4);
      }
    }, 900);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* CRM Heading Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-800/40 pb-6">
        <div className="space-y-1">
          <h2 className="text-3xl font-semibold tracking-tight text-white flex items-center gap-2">
            <Users className="w-8 h-8 text-indigo-500" /> Community CRM
          </h2>
          <p className="text-zinc-400 text-sm">Monitor community engagement, roster stats, and disengagement tracking risk indexes.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setIsMigrateOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-zinc-900/60 hover:bg-zinc-800 border border-zinc-800/60 rounded-xl text-zinc-300 hover:text-white transition-all text-xs font-semibold uppercase tracking-wider shadow-inner"
          >
            <Download className="w-4 h-4 text-indigo-400" /> Import & Migrate
          </button>
          
          <button className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold uppercase tracking-wider border border-indigo-500/40 shadow-lg shadow-indigo-600/15">
            <UserPlus className="w-4 h-4" /> Add Member
          </button>
        </div>
      </div>

      {/* Stats Quick Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-zinc-900/20 border border-zinc-800/50 rounded-2xl p-5 flex items-center justify-between">
          <div className="space-y-1.5">
            <span className="text-xs text-zinc-400 uppercase tracking-wider font-semibold">Total CRM Profiles</span>
            <h4 className="text-2xl font-bold text-white">{members.length}</h4>
          </div>
          <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-400">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-zinc-900/20 border border-zinc-800/50 rounded-2xl p-5 flex items-center justify-between">
          <div className="space-y-1.5">
            <span className="text-xs text-zinc-400 uppercase tracking-wider font-semibold">Weekly Inflow</span>
            <h4 className="text-2xl font-bold text-emerald-400">+14</h4>
          </div>
          <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl text-emerald-500">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-zinc-900/20 border border-zinc-800/50 rounded-2xl p-5 flex items-center justify-between">
          <div className="space-y-1.5">
            <span className="text-xs text-zinc-400 uppercase tracking-wider font-semibold">Disengagement Risk</span>
            <h4 className="text-2xl font-bold text-rose-500">
              {members.filter(m => m.status === "RISK").length}
            </h4>
          </div>
          <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl text-rose-500">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-zinc-900/20 border border-zinc-800/50 rounded-2xl p-5 flex items-center justify-between">
          <div className="space-y-1.5">
            <span className="text-xs text-zinc-400 uppercase tracking-wider font-semibold">Connected Services</span>
            <h4 className="text-2xl font-bold text-indigo-400">
              {isSeeded ? "PCO / Breeze" : "None"}
            </h4>
          </div>
          <div className="p-3 bg-zinc-900 border border-zinc-800 rounded-xl text-indigo-400">
            <Database className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-zinc-900/10 border border-zinc-800/40 p-4 rounded-2xl">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3.5 top-3 w-4.5 h-4.5 text-zinc-600" />
          <input 
            type="text"
            value={search}
            onChange={handleSearch}
            placeholder="Search by name, email, or role..."
            className="w-full bg-zinc-950/40 border border-zinc-800 hover:border-zinc-700 focus:border-indigo-500/50 rounded-xl pl-11 pr-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all text-white placeholder:text-zinc-600"
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-2 bg-zinc-950/30 border border-zinc-800 rounded-xl px-3 py-2 text-zinc-400">
            <Filter className="w-4 h-4 text-zinc-500" />
            <select 
              value={ministryFilter}
              onChange={(e) => setMinistryFilter(e.target.value)}
              className="bg-transparent text-xs text-zinc-300 focus:outline-none cursor-pointer"
            >
              <option value="all">All Ministries</option>
              <option value="Worship Team">Worship Team</option>
              <option value="Welcome & Greeting">Welcome & Greeting</option>
              <option value="Kids Ministry">Kids Ministry</option>
              <option value="Pastoral Care Team">Pastoral Care Team</option>
            </select>
          </div>

          <div className="flex items-center gap-2 bg-zinc-950/30 border border-zinc-800 rounded-xl px-3 py-2 text-zinc-400">
            <Filter className="w-4 h-4 text-zinc-500" />
            <select 
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-transparent text-xs text-zinc-300 focus:outline-none cursor-pointer"
            >
              <option value="all">All Engagement Levels</option>
              <option value="ACTIVE">Highly Engaged</option>
              <option value="RISK">At Risk / Inactive</option>
            </select>
          </div>
        </div>
      </div>

      {/* Members Main Directory Table */}
      <div className="bg-zinc-900/10 border border-zinc-800/40 rounded-3xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-800/50 bg-zinc-900/30 text-zinc-500 text-[10px] uppercase font-bold tracking-wider">
                <th className="px-6 py-4">Profile & Engagement</th>
                <th className="px-6 py-4">Contact Info</th>
                <th className="px-6 py-4">Ministry Workspaces</th>
                <th className="px-6 py-4">System Role</th>
                <th className="px-6 py-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/30">
              {filteredMembers.map((member) => (
                <tr key={member.id} className="hover:bg-zinc-900/20 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img src={member.avatar} alt={member.name} className="w-10 h-10 rounded-xl object-cover border border-zinc-800 group-hover:border-zinc-700 transition-all" />
                      <div>
                        <h4 className="text-sm font-semibold text-white group-hover:text-indigo-400 transition-colors">{member.name}</h4>
                        <span className="text-[10px] text-zinc-500">Last active: {member.lastActive}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                      <Mail className="w-3.5 h-3.5 text-zinc-600" /> {member.email}
                    </div>
                    {member.phone && (
                      <div className="flex items-center gap-1.5 text-xs text-zinc-500">
                        <Phone className="w-3.5 h-3.5 text-zinc-600" /> {member.phone}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1.5 max-w-xs">
                      {member.ministries.length > 0 ? (
                        member.ministries.map((m) => (
                          <span key={m} className="text-[10px] bg-zinc-900 text-zinc-400 border border-zinc-800 px-2 py-0.5 rounded-md font-medium">
                            {m}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs italic text-zinc-600">None assigned</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 px-2 py-1 rounded-md tracking-wider">
                      {member.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className={`text-[10px] font-semibold tracking-wider px-2.5 py-1 rounded-full uppercase
                      ${member.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : ''}
                      ${member.status === 'RISK' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20 animate-pulse' : ''}
                      ${member.status === 'INACTIVE' ? 'bg-zinc-800 text-zinc-500' : ''}
                    `}>
                      {member.status === 'RISK' ? '🔴 Disengaged' : member.status === 'ACTIVE' ? '🟢 Engaged' : 'Inactive'}
                    </span>
                  </td>
                </tr>
              ))}

              {filteredMembers.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-zinc-500 text-sm">
                    No members match search filters. Click **Import & Migrate** to preload additional data.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Migration Wizard Modal Overlay */}
      <AnimatePresence>
        {isMigrateOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMigrateOpen(false)}
              className="absolute inset-0 bg-zinc-950/80 backdrop-blur-md"
            />
            
            {/* Modal Body */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="bg-zinc-900 border border-zinc-800 rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl relative z-10 min-h-[460px] flex flex-col justify-between"
            >
              {/* Modal Header */}
              <div className="h-16 px-6 border-b border-zinc-800 flex items-center justify-between bg-zinc-950/40">
                <span className="text-xs font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-1.5">
                  <Database className="w-4 h-4 text-indigo-400" /> Data Migrator
                </span>
                <span className="text-xs text-indigo-400 font-medium">Step {migrateStep} of 4</span>
              </div>

              {/* Steps Scroll Panel */}
              <div className="flex-1 p-6 sm:p-8">
                
                {/* Step 1: Provider selection */}
                {migrateStep === 1 && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold text-white">Switching is Easy</h3>
                      <p className="text-xs text-zinc-400 mt-1">Connect your existing platform to securely migrate all rosters and calendars instantly.</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {/* PCO */}
                      <button 
                        onClick={() => { setMigrateProvider("pco"); setMigrateStep(2); }}
                        className="p-5 bg-zinc-950/50 hover:bg-indigo-500/10 border border-zinc-800 hover:border-indigo-500/40 rounded-2xl flex flex-col items-center gap-4 text-center transition-all duration-300 group cursor-pointer"
                      >
                        <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-emerald-400 font-bold group-hover:scale-105 transition-all text-sm uppercase">PCO</div>
                        <div>
                          <h4 className="text-xs font-bold text-zinc-200 group-hover:text-white uppercase tracking-wider">Planning Center</h4>
                          <p className="text-[10px] text-zinc-500 mt-1">Direct API Sync</p>
                        </div>
                      </button>

                      {/* Breeze */}
                      <button 
                        onClick={() => { setMigrateProvider("breeze"); setMigrateStep(2); }}
                        className="p-5 bg-zinc-950/50 hover:bg-indigo-500/10 border border-zinc-800 hover:border-indigo-500/40 rounded-2xl flex flex-col items-center gap-4 text-center transition-all duration-300 group cursor-pointer"
                      >
                        <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-blue-400 font-bold group-hover:scale-105 transition-all text-sm uppercase">Breeze</div>
                        <div>
                          <h4 className="text-xs font-bold text-zinc-200 group-hover:text-white uppercase tracking-wider">Breeze ChMS</h4>
                          <p className="text-[10px] text-zinc-500 mt-1">Direct Integration</p>
                        </div>
                      </button>

                      {/* CSV */}
                      <button 
                        onClick={() => { setMigrateProvider("csv"); setMigrateStep(2); }}
                        className="p-5 bg-zinc-950/50 hover:bg-indigo-500/10 border border-zinc-800 hover:border-indigo-500/40 rounded-2xl flex flex-col items-center gap-4 text-center transition-all duration-300 group cursor-pointer"
                      >
                        <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-indigo-400 group-hover:scale-105 transition-all"><Upload className="w-5 h-5" /></div>
                        <div>
                          <h4 className="text-xs font-bold text-zinc-200 group-hover:text-white uppercase tracking-wider">CSV Spreadsheet</h4>
                          <p className="text-[10px] text-zinc-500 mt-1">Fast upload & mapping</p>
                        </div>
                      </button>
                    </div>
                  </div>
                )}

                {/* Step 2: Mapping Fields */}
                {migrateStep === 2 && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                        Map Data Columns
                      </h3>
                      <p className="text-xs text-zinc-400 mt-1">Verify that source database properties map correctly to your community attributes.</p>
                    </div>

                    <div className="bg-zinc-950/40 border border-zinc-800/80 rounded-2xl overflow-hidden p-4 space-y-4">
                      {/* Mapping attributes */}
                      {[
                        { label: "First Name", key: "firstName", opt: ["first_name", "fname", "name_first"] },
                        { label: "Last Name", key: "lastName", opt: ["last_name", "lname", "name_last"] },
                        { label: "Primary Email", key: "email", opt: ["email_address", "mail", "primary_email"] },
                        { label: "Primary Phone", key: "phone", opt: ["phone_number", "mobile", "tel"] }
                      ].map((item) => (
                        <div key={item.key} className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-zinc-800/50 pb-3 last:border-b-0 last:pb-0">
                          <span className="text-xs font-semibold text-zinc-300 uppercase tracking-wide">{item.label}</span>
                          <select 
                            value={mappedColumns[item.key as keyof typeof mappedColumns]}
                            onChange={(e) => setMappedColumns({...mappedColumns, [item.key]: e.target.value})}
                            className="bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-zinc-400 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                          >
                            {item.opt.map(o => (
                              <option key={o} value={o}>{o}</option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-end gap-3 mt-4">
                      <button 
                        onClick={() => setMigrateStep(1)}
                        className="px-4 py-2 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-white rounded-xl text-xs font-semibold uppercase tracking-wider"
                      >
                        Back
                      </button>
                      <button 
                        onClick={handleStartImport}
                        className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold uppercase tracking-wider border border-indigo-500/40"
                      >
                        Continue to Import
                      </button>
                    </div>
                  </div>
                )}

                {/* Step 3: Simulation Sync Progress */}
                {migrateStep === 3 && (
                  <div className="space-y-8 flex flex-col items-center justify-center text-center py-10">
                    <div className="relative flex items-center justify-center">
                      <div className="absolute inset-0 bg-indigo-500 blur-2xl opacity-20 rounded-full" />
                      <Loader2 className="w-12 h-12 text-indigo-400 animate-spin relative z-10" />
                    </div>

                    <div className="space-y-3 w-full max-w-sm">
                      <h3 className="text-base font-semibold text-white">Importing Church Directory</h3>
                      <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden relative shadow-inner">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${importProgress}%` }}
                          transition={{ duration: 0.5 }}
                          className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
                        />
                      </div>
                      <div className="flex justify-between items-center text-[10px] font-semibold text-zinc-500 tracking-wider">
                        <span>{importProgress}% Complete</span>
                        <span className="animate-pulse">{importStatus}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 4: Magical Complete landing page */}
                {migrateStep === 4 && (
                  <div className="space-y-6 flex flex-col items-center justify-center text-center py-6">
                    <div className="w-14 h-14 rounded-full bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center shadow-lg relative group">
                      <div className="absolute inset-0 bg-indigo-500/20 blur-lg rounded-full" />
                      <CheckCircle2 className="w-8 h-8 text-indigo-400 relative z-10" />
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-lg font-bold text-white tracking-tight">Magical Import Complete!</h3>
                      <p className="text-xs text-zinc-400 max-w-md">
                        We have successfully migrated **3 new ministries**, **42 profiles**, **2 active scheduling gaps**, and initialized AI disengagement logs.
                      </p>
                    </div>

                    <div className="pt-4">
                      <button 
                        onClick={() => { setIsMigrateOpen(false); setMigrateStep(1); }}
                        className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold uppercase tracking-wider border border-indigo-500/40 transition-all flex items-center gap-2 group"
                      >
                        Explore Active CRM <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-all" />
                      </button>
                    </div>
                  </div>
                )}

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      
    </div>
  );
}

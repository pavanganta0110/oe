"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Church, 
  MapPin, 
  Users, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft, 
  Sparkles, 
  Sliders, 
  Send, 
  Plus, 
  Trash2,
  Database,
  Layers,
  ArrowUpRight
} from "lucide-react";
import { useRouter } from "next/navigation";

export default function OnboardingWizard() {
  const [step, setStep] = useState(1);
  const router = useRouter();

  // Step 1: Organization State
  const [churchName, setChurchName] = useState("");
  const [subdomain, setSubdomain] = useState("");
  const [denomination, setDenomination] = useState("Non-Denominational");
  const [attendance, setAttendance] = useState("100-500");

  // Step 2: Workspaces State
  const [selectedMinistries, setSelectedMinistries] = useState<string[]>([
    "Worship Team",
    "Welcome & Greeting"
  ]);
  const [customMinistry, setCustomMinistry] = useState("");

  // Step 3: AI State
  const [summaryInterval, setSummaryInterval] = useState("75");
  const [disengageDays, setDisengageDays] = useState("14");
  const [autoMatching, setAutoMatching] = useState(true);

  // Step 4: Invites & Migration State
  const [invites, setInvites] = useState<{ email: string; role: string }[]>([
    { email: "pastor@church.com", role: "PASTOR" }
  ]);
  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState("VOLUNTEER_LEADER");
  const [enableMigrationSeed, setEnableMigrationSeed] = useState(true);

  const steps = [
    { id: 1, title: "Church Profile", icon: Church },
    { id: 2, title: "Workspaces", icon: Layers },
    { id: 3, title: "AI Optimization", icon: Sliders },
    { id: 4, title: "Core Team", icon: Users },
  ];

  const toggleMinistry = (min: string) => {
    if (selectedMinistries.includes(min)) {
      setSelectedMinistries(selectedMinistries.filter(m => m !== min));
    } else {
      setSelectedMinistries([...selectedMinistries, min]);
    }
  };

  const addCustomMinistry = () => {
    if (customMinistry.trim() && !selectedMinistries.includes(customMinistry.trim())) {
      setSelectedMinistries([...selectedMinistries, customMinistry.trim()]);
      setCustomMinistry("");
    }
  };

  const addInvite = () => {
    if (newEmail.trim() && !invites.some(i => i.email === newEmail.trim())) {
      setInvites([...invites, { email: newEmail.trim(), role: newRole }]);
      setNewEmail("");
    }
  };

  const removeInvite = (index: number) => {
    setInvites(invites.filter((_, idx) => idx !== index));
  };

  const handleNext = () => {
    if (step < 4) {
      setStep(step + 1);
    } else {
      // Seed premium mock datasets in localStorage for immediate frontend demonstration if requested
      if (enableMigrationSeed) {
        localStorage.setItem("oneroomos_seeded_crm", "true");
        localStorage.setItem("oneroomos_church_name", churchName || "Grace Fellowship");
        localStorage.setItem("oneroomos_denomination", denomination);
      }
      router.push("/"); // Navigate to dashboard
    }
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950 text-zinc-50 relative overflow-hidden font-sans">
      
      {/* Dynamic Background Premium Lighting Orbs */}
      <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-[140px] pointer-events-none animate-pulse duration-[8000ms]" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-purple-500/10 rounded-full blur-[140px] pointer-events-none animate-pulse duration-[6000ms]" />

      <div className="w-full max-w-3xl p-6 relative z-10">
        
        {/* Header Branding */}
        <div className="text-center mb-10 flex flex-col items-center">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600/10 border border-indigo-500/30 flex items-center justify-center mb-4 shadow-inner relative group overflow-hidden">
            <div className="absolute inset-0 bg-indigo-500/20 blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <Church className="w-6 h-6 text-indigo-400 relative z-10" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Setup OneRoom OS</h1>
          <p className="text-sm text-zinc-400 mt-1">Deploying the world's most intelligent church operating system</p>
        </div>

        {/* Progress Tracker */}
        <div className="flex items-center justify-between mb-8 max-w-xl mx-auto px-4">
          {steps.map((s, i) => (
            <div key={s.id} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center gap-2 relative">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all duration-500 relative
                  ${step >= s.id 
                    ? 'border-indigo-500 bg-indigo-500/15 text-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.2)]' 
                    : 'border-zinc-800 bg-zinc-900/60 text-zinc-500'}
                `}>
                  {step > s.id ? <CheckCircle2 className="w-4 h-4 text-indigo-400" /> : <s.icon className="w-4 h-4" />}
                </div>
                <span className={`text-[10px] font-semibold uppercase tracking-wider hidden sm:block
                  ${step >= s.id ? 'text-indigo-400' : 'text-zinc-500'}
                `}>
                  {s.title}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div className="flex-1 h-[2px] mx-2 relative overflow-hidden bg-zinc-800">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: step > s.id ? "100%" : "0%" }}
                    transition={{ duration: 0.5 }}
                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Wizard Form Area (Glassmorphic) */}
        <div className="bg-zinc-900/30 backdrop-blur-2xl border border-zinc-800/60 rounded-3xl p-6 sm:p-8 shadow-2xl min-h-[460px] flex flex-col justify-between transition-all">
          
          <div className="flex-1">
            <AnimatePresence mode="wait">
              
              {/* Step 1: Church Profile */}
              {step === 1 && (
                <motion.div 
                  key="step1"
                  initial={{ opacity: 0, x: 20 }} 
                  animate={{ opacity: 1, x: 0 }} 
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-6"
                >
                  <div className="border-b border-zinc-800/40 pb-4">
                    <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-indigo-400" /> Church Profile
                    </h2>
                    <p className="text-sm text-zinc-400 mt-1">Configure your community identity and unique digital workspace address.</p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Church Name</label>
                      <input 
                        type="text" 
                        value={churchName}
                        onChange={(e) => setChurchName(e.target.value)}
                        placeholder="e.g. Grace Fellowship" 
                        className="w-full bg-zinc-950/40 border border-zinc-800 hover:border-zinc-700 focus:border-indigo-500/50 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all text-white placeholder:text-zinc-600" 
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Workspace Subdomain</label>
                      <div className="flex shadow-sm rounded-xl overflow-hidden">
                        <input 
                          type="text" 
                          value={subdomain}
                          onChange={(e) => setSubdomain(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                          placeholder="gracefellowship" 
                          className="flex-1 bg-zinc-950/40 border border-zinc-800 border-r-0 hover:border-zinc-700 focus:border-indigo-500/50 px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all text-white placeholder:text-zinc-600" 
                        />
                        <div className="bg-zinc-900/60 border border-zinc-800 border-l-0 px-4 flex items-center text-xs font-medium text-zinc-500">
                          .oneroomos.com
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Denomination / Style</label>
                      <select 
                        value={denomination}
                        onChange={(e) => setDenomination(e.target.value)}
                        className="w-full bg-zinc-950/40 border border-zinc-800 hover:border-zinc-700 focus:border-indigo-500/50 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all text-zinc-300"
                      >
                        <option value="Non-Denominational">Non-Denominational</option>
                        <option value="Baptist">Baptist</option>
                        <option value="Methodist">Methodist</option>
                        <option value="Presbyterian">Presbyterian</option>
                        <option value="Pentecostal">Pentecostal / Charismatic</option>
                        <option value="Anglican / Episcopal">Anglican / Episcopal</option>
                        <option value="Catholic">Catholic</option>
                        <option value="Other">Other Community Church</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Estimated Attendance</label>
                      <select 
                        value={attendance}
                        onChange={(e) => setAttendance(e.target.value)}
                        className="w-full bg-zinc-950/40 border border-zinc-800 hover:border-zinc-700 focus:border-indigo-500/50 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all text-zinc-300"
                      >
                        <option value="Under 100">Under 100 members</option>
                        <option value="100-500">100 - 500 members</option>
                        <option value="500-1500">500 - 1,500 members</option>
                        <option value="1500+">1,500+ members (Mega-church)</option>
                      </select>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 2: Workspaces Setup */}
              {step === 2 && (
                <motion.div 
                  key="step2"
                  initial={{ opacity: 0, x: 20 }} 
                  animate={{ opacity: 1, x: 0 }} 
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-6"
                >
                  <div className="border-b border-zinc-800/40 pb-4">
                    <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                      <Layers className="w-5 h-5 text-indigo-400" /> Ministry Workspaces
                    </h2>
                    <p className="text-sm text-zinc-400 mt-1">Select the operational departments or volunteer teams you want to instantiate.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    {[
                      "Worship Team",
                      "Welcome & Greeting",
                      "Kids Ministry",
                      "Youth Ministry",
                      "Outreach & Missions",
                      "Pastoral Care Team",
                      "Media & Tech Setup",
                      "Event Coordination"
                    ].map((min) => {
                      const active = selectedMinistries.includes(min);
                      return (
                        <button
                          key={min}
                          type="button"
                          onClick={() => toggleMinistry(min)}
                          className={`flex items-center justify-between p-4 rounded-xl border text-left transition-all duration-300
                            ${active 
                              ? 'bg-indigo-500/10 border-indigo-500/40 text-indigo-300 shadow-sm shadow-indigo-500/5' 
                              : 'bg-zinc-950/30 border-zinc-800/60 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'}`}
                        >
                          <span className="text-xs font-semibold tracking-wide uppercase">{min}</span>
                          <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-all
                            ${active ? 'border-indigo-400 bg-indigo-500 text-white' : 'border-zinc-700 bg-transparent'}`}
                          >
                            {active && <CheckCircle2 className="w-3 h-3 text-white" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Add Custom Workspace */}
                  <div className="flex gap-2 pt-2">
                    <input 
                      type="text" 
                      value={customMinistry}
                      onChange={(e) => setCustomMinistry(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && addCustomMinistry()}
                      placeholder="Add custom ministry (e.g. Hospitality Guild)..."
                      className="flex-1 bg-zinc-950/40 border border-zinc-800 hover:border-zinc-700 focus:border-indigo-500/50 rounded-xl px-4 py-3 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all text-white placeholder:text-zinc-600"
                    />
                    <button 
                      type="button"
                      onClick={addCustomMinistry}
                      className="bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 border border-indigo-500/30 font-semibold text-xs rounded-xl px-5 transition-all flex items-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" /> Add
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Step 3: AI Configuration */}
              {step === 3 && (
                <motion.div 
                  key="step3"
                  initial={{ opacity: 0, x: 20 }} 
                  animate={{ opacity: 1, x: 0 }} 
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-6"
                >
                  <div className="border-b border-zinc-800/40 pb-4">
                    <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                      <Sliders className="w-5 h-5 text-indigo-400" /> AI Optimization Center
                    </h2>
                    <p className="text-sm text-zinc-400 mt-1">Configure automated triggers for background rolling summaries and pastoral alerts.</p>
                  </div>

                  <div className="space-y-6 pt-2">
                    {/* Rolling Summary Trigger Interval */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Rolling Summary Interval</span>
                        <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2 py-1 rounded-md">Every {summaryInterval} Messages</span>
                      </div>
                      <input 
                        type="range" 
                        min="25" 
                        max="150" 
                        step="25"
                        value={summaryInterval}
                        onChange={(e) => setSummaryInterval(e.target.value)}
                        className="w-full accent-indigo-500 bg-zinc-800 h-1.5 rounded-lg appearance-none cursor-pointer"
                      />
                      <p className="text-[11px] text-zinc-500">Determines how often the background RollingSummaryWorker updates operational contexts.</p>
                    </div>

                    {/* Member Disengagement Lookback */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Disengagement Lookback Window</span>
                        <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2 py-1 rounded-md">{disengageDays} Days Inactive</span>
                      </div>
                      <input 
                        type="range" 
                        min="7" 
                        max="30" 
                        step="7"
                        value={disengageDays}
                        onChange={(e) => setDisengageDays(e.target.value)}
                        className="w-full accent-indigo-500 bg-zinc-800 h-1.5 rounded-lg appearance-none cursor-pointer"
                      />
                      <p className="text-[11px] text-zinc-500">Flags members who show zero interaction events within this period for pastoral care.</p>
                    </div>

                    {/* Volunteer Matching Switch */}
                    <div className="p-4 rounded-2xl bg-indigo-500/5 border border-indigo-500/15 flex items-start gap-4">
                      <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                        <Sparkles className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-semibold text-white uppercase tracking-wider">Proactive Volunteer Matching</h4>
                          <button
                            type="button"
                            onClick={() => setAutoMatching(!autoMatching)}
                            className={`w-10 h-6 rounded-full flex items-center p-0.5 transition-colors duration-300
                              ${autoMatching ? 'bg-indigo-600 justify-end' : 'bg-zinc-800 justify-start'}`}
                          >
                            <motion.div layout className="w-5 h-5 bg-white rounded-full shadow-md" />
                          </button>
                        </div>
                        <p className="text-[11px] text-zinc-400 mt-1.5 leading-relaxed">
                          Automatically scans under-rostered events or ministries and matches highly engaged candidates from the directory.
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 4: Core Team Invites & Data Seeding */}
              {step === 4 && (
                <motion.div 
                  key="step4"
                  initial={{ opacity: 0, x: 20 }} 
                  animate={{ opacity: 1, x: 0 }} 
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-6"
                >
                  <div className="border-b border-zinc-800/40 pb-4">
                    <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                      <Users className="w-5 h-5 text-indigo-400" /> Core Team & Data Setup
                    </h2>
                    <p className="text-sm text-zinc-400 mt-1">Invite staff colleagues and choose whether to start with preloaded demo data.</p>
                  </div>

                  <div className="space-y-4 pt-2">
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input 
                        type="email" 
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && addInvite()}
                        placeholder="co-pastor@church.com"
                        className="flex-1 bg-zinc-950/40 border border-zinc-800 hover:border-zinc-700 focus:border-indigo-500/50 rounded-xl px-4 py-3 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500/50 transition-all text-white placeholder:text-zinc-600"
                      />
                      <div className="flex gap-2">
                        <select 
                          value={newRole}
                          onChange={(e) => setNewRole(e.target.value)}
                          className="bg-zinc-950/40 border border-zinc-800 rounded-xl px-3 py-3 text-xs text-zinc-300 focus:outline-none focus:ring-1 focus:ring-indigo-500/50"
                        >
                          <option value="PASTOR">Pastor / Clergy</option>
                          <option value="MINISTRY_LEADER">Ministry Leader</option>
                          <option value="VOLUNTEER_LEADER">Volunteer Leader</option>
                        </select>
                        <button 
                          type="button"
                          onClick={addInvite}
                          className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl px-5 transition-all flex items-center gap-1.5"
                        >
                          Invite
                        </button>
                      </div>
                    </div>

                    {/* Invites list */}
                    <div className="max-h-24 overflow-y-auto space-y-1.5 pr-2 custom-scrollbar">
                      {invites.map((invite, index) => (
                        <div key={invite.email} className="flex items-center justify-between p-3 rounded-xl bg-zinc-950/30 border border-zinc-800/40 hover:bg-zinc-950/50 transition-colors">
                          <div className="flex flex-col">
                            <span className="text-xs text-zinc-200">{invite.email}</span>
                            <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider mt-0.5">{invite.role}</span>
                          </div>
                          <button 
                            type="button" 
                            onClick={() => removeInvite(index)}
                            className="p-1.5 text-zinc-500 hover:text-red-400 rounded-lg hover:bg-red-500/10 transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Preload Simulation Seed Switch */}
                    <div className="p-4 rounded-2xl bg-indigo-500/5 border border-indigo-500/15 flex items-start gap-4 mt-4">
                      <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                        <Database className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-semibold text-white uppercase tracking-wider">Preload Beautiful Demonstration Data</h4>
                          <button
                            type="button"
                            onClick={() => setEnableMigrationSeed(!enableMigrationSeed)}
                            className={`w-10 h-6 rounded-full flex items-center p-0.5 transition-colors duration-300
                              ${enableMigrationSeed ? 'bg-indigo-600 justify-end' : 'bg-zinc-800 justify-start'}`}
                          >
                            <motion.div layout className="w-5 h-5 bg-white rounded-full shadow-md" />
                          </button>
                        </div>
                        <p className="text-[11px] text-zinc-400 mt-1.5 leading-relaxed">
                          Populates your workspace instantly with 50+ simulated records (members, ministries, disengagement flags, events) so that the operating system is ready for premium visual demos immediately!
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

            </AnimatePresence>
          </div>

          {/* Bottom Control Bar */}
          <div className="pt-6 mt-8 flex items-center justify-between border-t border-zinc-800/40">
            <button 
              type="button"
              onClick={handleBack}
              className={`flex items-center text-xs font-semibold text-zinc-400 hover:text-zinc-100 transition-colors uppercase tracking-wider ${step === 1 ? 'invisible' : ''}`}
            >
              <ArrowLeft className="w-4 h-4 mr-2" /> Back
            </button>
            <button 
              type="button"
              onClick={handleNext}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs uppercase tracking-wider rounded-xl px-6 py-3.5 transition-all flex items-center group shadow-lg shadow-indigo-600/15 hover:shadow-indigo-600/25 active:translate-y-0.5 border border-indigo-500/40"
            >
              {step === 4 ? "Launch Operating System" : "Continue"}
              {step < 4 && <ArrowRight className="w-4 h-4 ml-2 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />}
              {step === 4 && <ArrowUpRight className="w-4 h-4 ml-2 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}

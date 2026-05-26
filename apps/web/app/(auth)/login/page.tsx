"use client";

import Link from "next/link";
import { 
  Church, 
  ArrowRight, 
  Loader2, 
  Shield, 
  Heart, 
  Users, 
  Briefcase, 
  User, 
  Eye, 
  UserCheck, 
  Sparkles,
  Lock,
  Layers,
  Zap,
  Activity,
  HeartHandshake
} from "lucide-react";
import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";

interface DemoAccount {
  name: string;
  role: string;
  email: string;
  desc: string;
  color: string;
  icon: any;
  tier: string;
}

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loadingRole, setLoadingRole] = useState<string | null>(null);
  const [error, setError] = useState("");
  const router = useRouter();

  const demoAccounts: DemoAccount[] = [
    {
      name: "Alex Platformer",
      role: "SUPER_ADMIN",
      email: "alex@oneroom.os",
      desc: "Oversight of entire infrastructure, all tenants, global billing & global AI configurations.",
      color: "from-indigo-600 to-indigo-800 border-indigo-500/30 text-indigo-400 shadow-indigo-950/40",
      icon: Shield,
      tier: "Tier 0 • Platform"
    },
    {
      name: "Sarah Administrator",
      role: "CHURCH_ADMIN",
      email: "sarah@oneroom.os",
      desc: "Controls CRM, staff assignments, operational security, and targeted workflows.",
      color: "from-blue-600 to-blue-800 border-blue-500/30 text-blue-400 shadow-blue-950/40",
      icon: Layers,
      tier: "Tier 1 • Admin"
    },
    {
      name: "Matt Greyson",
      role: "PASTOR",
      email: "matt@oneroom.os",
      desc: "Accesses confidential pastoral care logs, spiritual escalations, and huddle activities.",
      color: "from-amber-600 to-amber-800 border-amber-500/30 text-amber-400 shadow-amber-950/40",
      icon: Heart,
      tier: "Tier 2 • Pastor"
    },
    {
      name: "Jane Staffer",
      role: "STAFF",
      email: "jane@oneroom.os",
      desc: "Manages event schedule boards, serving team assignments, and operational task rotas.",
      color: "from-teal-600 to-teal-800 border-teal-500/30 text-teal-400 shadow-teal-950/40",
      icon: Briefcase,
      tier: "Tier 3 • Operations"
    },
    {
      name: "Sarah Jenkins",
      role: "MINISTRY_LEADER",
      email: "jenkins@oneroom.os",
      desc: "Coordinates Worship and AV Tech registries, active rosters, and department channels.",
      color: "from-emerald-600 to-emerald-800 border-emerald-500/30 text-emerald-400 shadow-emerald-950/40",
      icon: Sparkles,
      tier: "Tier 4 • Department"
    },
    {
      name: "Keith Miller",
      role: "SMALL_GROUP_LEADER",
      email: "keith@oneroom.os",
      desc: "Manages Small Group roster files, attendance checks, and relational support chains.",
      color: "from-purple-600 to-purple-800 border-purple-500/30 text-purple-400 shadow-purple-950/40",
      icon: Users,
      tier: "Tier 5 • Relational"
    },
    {
      name: "Emily Taylor",
      role: "VOLUNTEER",
      email: "emily@oneroom.os",
      desc: "Accesses Welcome Crew serving rota and personal tasks. Experiences relational mobile cards.",
      color: "from-pink-600 to-pink-800 border-pink-500/30 text-pink-400 shadow-pink-950/40",
      icon: HeartHandshake,
      tier: "Tier 6 • Serving"
    },
    {
      name: "Rusty Cooper",
      role: "MEMBER",
      email: "rusty@oneroom.os",
      desc: "Sees warm, community-first Mobile Dashboard, milestone celebrations, and giving reports.",
      color: "from-cyan-600 to-cyan-800 border-cyan-500/30 text-cyan-400 shadow-cyan-950/40",
      icon: User,
      tier: "Tier 7 • Member"
    },
    {
      name: "Guest John",
      role: "GUEST",
      email: "john@oneroom.os",
      desc: "Interacts with public welcome announcements, onboarding channels, and digital request forms.",
      color: "from-zinc-600 to-zinc-800 border-zinc-500/30 text-zinc-400 shadow-zinc-950/40",
      icon: Eye,
      tier: "Tier 8 • Public"
    }
  ];

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;
    setIsLoading(true);
    setError("");

    try {
      await performSignIn(email.toLowerCase().trim(), password);
    } catch (err) {
      setError("An unexpected error occurred");
      setIsLoading(false);
    }
  };

  const handleDemoSignIn = async (account: DemoAccount) => {
    if (isLoading || loadingRole) return;
    setLoadingRole(account.role);
    setError("");

    // Sync simulated role into local storage for backwards compatibility
    if (typeof window !== "undefined") {
      localStorage.setItem("oneroom-active-role", account.role);
      // Turn off developer mode by default for signed-in experience, keeping dashboards 100% clean
      localStorage.setItem("oneroom-sandbox-mode", "false");
    }

    try {
      await performSignIn(account.email, "demo-password");
    } catch (err) {
      setError(`Failed to sign in as ${account.name}`);
      setLoadingRole(null);
    }
  };

  const performSignIn = async (loginEmail: string, loginPass: string) => {
    const res = await signIn("credentials", {
      email: loginEmail,
      password: loginPass,
      redirect: false,
    });

    if (res?.error) {
      setError("Invalid credentials or authentication server is offline");
      setIsLoading(false);
      setLoadingRole(null);
    } else {
      router.push("/");
      router.refresh();
    }
  };

  return (
    <div className="min-h-screen w-full bg-zinc-950 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-950/30 via-zinc-950 to-zinc-950 relative overflow-y-auto py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      
      {/* Immersive glowing canvas bg */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 right-1/4 w-[500px] h-[500px] bg-purple-500/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-6xl flex flex-col lg:flex-row gap-8 items-stretch relative z-10">
        
        {/* LEFT COLUMN: Login details card */}
        <div className="w-full lg:w-[38%] flex flex-col justify-between bg-zinc-900/40 backdrop-blur-xl border border-zinc-800/80 rounded-3xl p-8 sm:p-10 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-32 h-32 bg-indigo-500/10 blur-2xl rounded-full pointer-events-none" />
          
          <div>
            {/* Header logo */}
            <div className="flex items-center gap-3.5 mb-8">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-500 to-indigo-700 shadow-lg shadow-indigo-500/10 flex items-center justify-center">
                <Church className="w-6 h-6 text-white" />
              </div>
              <div className="text-left">
                <h1 className="text-lg font-bold tracking-tight text-white leading-none">OneRoom OS</h1>
                <p className="text-[10px] uppercase tracking-wider text-indigo-400 font-bold mt-1">Enterprise Operating System</p>
              </div>
            </div>

            <div className="text-left mb-6">
              <h2 className="text-2xl font-bold tracking-tight text-white mb-2">Welcome back</h2>
              <p className="text-zinc-400 text-sm">Enter your credentials to access your secure church workspace.</p>
            </div>

            {/* Login form */}
            <form className="space-y-4 text-left" onSubmit={handleLogin}>
              
              {error && (
                <div className="bg-red-500/10 border border-red-500/25 text-red-400 text-xs p-3.5 rounded-xl flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse shrink-0" />
                  <p className="font-semibold">{error}</p>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-400 uppercase tracking-wide ml-1">Email address</label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@oneroom.os"
                  required
                  disabled={isLoading || !!loadingRole}
                  className="w-full bg-zinc-950/60 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all font-medium"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between ml-1">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-wide">Password</label>
                  <Link href="#" className="text-xs font-bold text-indigo-400 hover:text-indigo-300">Forgot?</Link>
                </div>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  disabled={isLoading || !!loadingRole}
                  className="w-full bg-zinc-950/60 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all font-medium"
                />
              </div>

              <button 
                type="submit"
                disabled={isLoading || !!loadingRole}
                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:hover:bg-indigo-600 text-white font-bold rounded-xl px-4 py-3.5 transition-all flex items-center justify-center gap-2 group cursor-pointer shadow-lg shadow-indigo-600/10 text-sm uppercase tracking-wider mt-4"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    Sign In to Workspace
                    <ArrowRight className="w-4.5 h-4.5 opacity-70 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                  </>
                )}
              </button>
              
            </form>
          </div>

          <div className="mt-8 pt-6 border-t border-zinc-800/40 text-center text-xs text-zinc-500">
            Secure multi-tenant boundaries active. 
            <br />
            <span className="font-semibold text-indigo-400/80">Need platform-level deployment?</span> Contact admin.
          </div>
        </div>

        {/* RIGHT COLUMN: Interactive Demo Personas Selector */}
        <div className="flex-1 bg-zinc-900/35 backdrop-blur-xl border border-zinc-800/80 rounded-3xl p-8 sm:p-10 shadow-2xl flex flex-col justify-between relative overflow-hidden">
          <div className="absolute bottom-0 right-0 w-64 h-64 bg-purple-500/5 blur-3xl rounded-full pointer-events-none" />
          
          <div>
            {/* Header info */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800/60 pb-5 mb-6 text-left">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="bg-[#b28d46]/10 text-[#b28d46] border border-[#b28d46]/20 px-2 py-0.5 rounded text-[9px] font-black tracking-widest uppercase">DEMO EXPERIENCE</span>
                  <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded text-[9px] font-black tracking-widest uppercase">RBAC ENGINE</span>
                </div>
                <h3 className="text-xl font-extrabold tracking-tight text-white flex items-center gap-2">
                  <UserCheck className="w-5 h-5 text-indigo-400 animate-pulse" /> Seeded Persona Login Sandbox
                </h3>
                <p className="text-zinc-400 text-xs">
                  OneRoom OS features a dynamic, multi-dimensional RBAC engine. Different roles see entirely separate, unclustered dashboards, actions, and communication scopes. Select a seeded persona below to login instantly.
                </p>
              </div>
            </div>

            {/* Grid selector */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {demoAccounts.map((account) => {
                const isSelected = loadingRole === account.role;
                const IconComponent = account.icon;

                return (
                  <button
                    key={account.role}
                    onClick={() => handleDemoSignIn(account)}
                    disabled={isLoading || !!loadingRole}
                    className={`group text-left border rounded-2xl p-4.5 transition-all duration-300 relative overflow-hidden flex flex-col justify-between h-44 cursor-pointer
                      ${isSelected 
                        ? 'bg-zinc-900 border-indigo-500 shadow-xl shadow-indigo-950/20 scale-95 ring-2 ring-indigo-500/30' 
                        : 'bg-zinc-950/30 border-zinc-850 hover:bg-zinc-900/65 hover:border-zinc-700 hover:scale-[1.02] hover:shadow-lg hover:shadow-zinc-950'}`}
                  >
                    {/* Glowing highlight */}
                    <div className="absolute top-0 right-0 w-24 h-24 bg-zinc-800/10 blur-xl rounded-full group-hover:bg-indigo-500/5 transition-colors pointer-events-none" />

                    <div>
                      {/* Avatar initial + role name */}
                      <div className="flex items-center justify-between mb-3.5">
                        <div className={`w-9 h-9 rounded-xl flex items-center justify-center bg-gradient-to-tr ${account.color} border shadow-inner`}>
                          <IconComponent className="w-4.5 h-4.5 text-white" />
                        </div>
                        <span className="text-[9px] font-bold px-2 py-0.5 bg-zinc-900/80 border border-zinc-800 rounded-full text-zinc-500 uppercase tracking-wider group-hover:text-zinc-300 transition-colors">
                          {account.role.replace("_", " ")}
                        </span>
                      </div>

                      {/* User title */}
                      <p className="font-bold text-sm text-white group-hover:text-indigo-400 transition-colors leading-tight">{account.name}</p>
                      <p className="text-[10px] text-zinc-500 font-semibold mt-0.5 tracking-wide">{account.tier}</p>
                    </div>

                    <div className="mt-2.5 flex justify-between items-end">
                      <p className="text-[10px] text-zinc-500 group-hover:text-zinc-400 transition-colors leading-snug pr-4 line-clamp-2">
                        {account.desc}
                      </p>
                      
                      <div className={`w-7 h-7 rounded-lg bg-zinc-900 border border-zinc-850 group-hover:border-indigo-500/40 group-hover:bg-indigo-600/10 flex items-center justify-center text-zinc-600 group-hover:text-indigo-400 transition-all shrink-0
                        ${isSelected ? 'border-indigo-500 text-indigo-400 animate-spin bg-transparent' : ''}`}
                      >
                        {isSelected ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <ArrowRight className="w-4 h-4 transform group-hover:translate-x-0.5 transition-transform" />
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 border-t border-zinc-800/40 pt-5 text-zinc-500 text-[10px] flex justify-between items-center flex-wrap gap-2 text-left">
            <span className="flex items-center gap-1.5"><Lock className="w-3 h-3 text-indigo-400/80" /> Cryptographic multi-tenant vector databases active.</span>
            <span className="flex items-center gap-1.5"><Activity className="w-3 h-3 text-emerald-400/80" /> Simulated Audit Logs syncing active.</span>
          </div>
        </div>

      </div>
    </div>
  );
}

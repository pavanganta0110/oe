"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Home, 
  Users, 
  Calendar, 
  MessageSquare, 
  Settings, 
  Heart,
  Briefcase,
  Church,
  Bot,
  Menu,
  X,
  Smartphone,
  Terminal,
  LogOut
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { AiAssistantPanel } from "./AiAssistantPanel";
import { CommandPalette } from "./CommandPalette";
import { type Role } from "../../../packages/ai/routing/RBACPolicyEngine";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const [isAiPanelOpen, setIsAiPanelOpen] = useState(false);
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const [activeRole, setActiveRole] = useState<Role>("PASTOR");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("oneroom-active-role") as Role;
      if (saved) setActiveRole(saved);
    }

    const handleRoleChange = () => {
      if (typeof window !== "undefined") {
        const updated = localStorage.getItem("oneroom-active-role") as Role;
        if (updated) setActiveRole(updated);
      }
    };

    window.addEventListener("rbac-role-changed", handleRoleChange);
    window.addEventListener("storage", handleRoleChange);
    return () => {
      window.removeEventListener("rbac-role-changed", handleRoleChange);
      window.removeEventListener("storage", handleRoleChange);
    };
  }, []);

  // Dynamic navigation items based on active role
  const getNavItems = (role: Role) => {
    if (role === "SUPER_ADMIN") {
      return [
        { icon: Users, label: "CRM", href: "/crm" },
        { icon: Calendar, label: "Analytics", href: "/" },
        { icon: Briefcase, label: "Workflows", href: "/" },
        { icon: Bot, label: "Permissions", href: "/" },
        { icon: Church, label: "Imports", href: "/" },
        { icon: Terminal, label: "Audit Logs", href: "/" },
        { icon: Smartphone, label: "Figma Mobile App", href: "/mobile" },
      ];
    }

    if (role === "CHURCH_ADMIN") {
      return [
        { icon: Users, label: "CRM", href: "/crm" },
        { icon: Calendar, label: "Analytics", href: "/" },
        { icon: Briefcase, label: "Workflows", href: "/" },
        { icon: Bot, label: "Permissions", href: "/" },
        { icon: Church, label: "Imports", href: "/" },
        { icon: Terminal, label: "Audit Logs", href: "/" },
        { icon: Smartphone, label: "Figma Mobile App", href: "/mobile" },
      ];
    }

    if (role === "PASTOR" || role === "EXECUTIVE_PASTOR" || role === "CARE_PASTOR") {
      return [
        { icon: Home, label: "Care Dashboard", href: "/" },
        { icon: Briefcase, label: "Devotionals", href: "/" },
        { icon: MessageSquare, label: "Church Announcements", href: "/" },
        { icon: Calendar, label: "Congregation Insights", href: "/" },
        { icon: Heart, label: "Prayer Escalations", href: "/" },
        { icon: Smartphone, label: "Figma Mobile App", href: "/mobile" },
      ];
    }

    if (role === "STAFF") {
      return [
        { icon: Home, label: "Ops Dashboard", href: "/" },
        { icon: Briefcase, label: "Task Rota", href: "/" },
        { icon: Calendar, label: "Event Scheduler", href: "/" },
        { icon: Users, label: "Volunteer Coordinator", href: "/" },
        { icon: Smartphone, label: "Figma Mobile App", href: "/mobile" },
      ];
    }

    if (role === "MINISTRY_LEADER") {
      return [
        { icon: Home, label: "Ministry Hub", href: "/" },
        { icon: Church, label: "Ministry Workspace", href: "/" },
        { icon: Users, label: "Volunteers Roster", href: "/" },
        { icon: MessageSquare, label: "Ministry Chat", href: "/" },
        { icon: Smartphone, label: "Figma Mobile App", href: "/mobile" },
      ];
    }

    if (role === "SMALL_GROUP_LEADER") {
      return [
        { icon: Home, label: "Relational Home", href: "/" },
        { icon: Users, label: "Group Roster", href: "/" },
        { icon: Briefcase, label: "Attendance Sheet", href: "/" },
        { icon: Smartphone, label: "Figma Mobile App", href: "/mobile" },
      ];
    }

    if (role === "VOLUNTEER") {
      return [
        { icon: Home, label: "Volunteer Hub", href: "/" },
        { icon: Calendar, label: "Serving Schedule", href: "/" },
        { icon: Briefcase, label: "Assigned Tasks", href: "/" },
        { icon: Smartphone, label: "Figma Mobile App", href: "/mobile" },
      ];
    }

    if (role === "MEMBER") {
      return [
        { icon: Home, label: "Home", href: "/" },
        { icon: Users, label: "Groups", href: "/" },
        { icon: Calendar, label: "Events", href: "/" },
        { icon: Heart, label: "Prayer", href: "/" },
        { icon: MessageSquare, label: "Messages", href: "/" },
        { icon: Briefcase, label: "Giving", href: "/" },
        { icon: Smartphone, label: "Figma Mobile App", href: "/mobile" },
      ];
    }

    // GUEST gets public onboarding and welcome center only
    return [
      { icon: Heart, label: "Welcome Portal", href: "/" },
      { icon: Smartphone, label: "Figma Mobile App", href: "/mobile" },
    ];
  };

  const navItems = getNavItems(activeRole);

  // Listen for Cmd+K globally to open Command Palette
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsCommandOpen(prev => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const getHeaderTitle = () => {
    if (pathname === "/crm") return "Community CRM";
    if (pathname === "/mobile") return "Figma Mobile App Prototype";
    
    switch (activeRole) {
      case "SUPER_ADMIN": return "Platform Control Center";
      case "CHURCH_ADMIN": return "Church Admin Command Desk";
      case "EXECUTIVE_PASTOR": return "Executive Pastor Command Center";
      case "PASTOR": return "Spiritual Care Command Center";
      case "CARE_PASTOR": return "Pastoral Counseling & Care Desk";
      case "STAFF": return "Staff Operations Dashboard";
      case "MINISTRY_LEADER": return "Ministry Workspace Hub";
      case "SMALL_GROUP_LEADER": return "Small Group Relational Space";
      case "VOLUNTEER": return "Volunteer Service Hub";
      case "MEMBER": return "Summit Park Church Member Portal";
      case "GUEST": return "Summit Park Church Welcome Center";
      default: return "Dashboard Overview";
    }
  };

  const headerTitle = getHeaderTitle();

  return (
    <div className="flex h-screen w-full bg-zinc-950 text-zinc-50 overflow-hidden font-sans">
      
      {/* ⌘+K Command Palette */}
      <CommandPalette isOpen={isCommandOpen} onClose={() => setIsCommandOpen(false)} />

      {/* Left Sidebar Navigation (Desktop) */}
      <motion.aside 
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-20 lg:w-64 hidden md:flex flex-col justify-between border-r border-zinc-800/50 bg-zinc-950/80 backdrop-blur-xl z-20"
      >
        <div>
          <div className="h-20 flex items-center justify-center lg:justify-start lg:px-6 border-b border-zinc-800/50">
            <Church className="w-8 h-8 text-indigo-500 animate-pulse duration-[5000ms]" />
            <span className="hidden lg:block ml-3 font-semibold text-lg tracking-tight bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">OneRoom OS</span>
          </div>

          <div className="py-6 flex flex-col gap-2 px-3">
            {navItems.map((item, i) => {
              // Exact match or active route highlighting
              const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
              return (
                <Link 
                  key={i}
                  href={item.href}
                  className={`flex items-center justify-center lg:justify-start px-3 h-12 rounded-xl transition-all duration-300 group
                    ${active 
                      ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shadow-inner" 
                      : "hover:bg-zinc-800/40 text-zinc-400 hover:text-zinc-100 border border-transparent"}`}
                >
                  <item.icon className={`w-5 h-5 transition-transform group-hover:scale-105 ${active ? "text-indigo-400" : "text-zinc-500 group-hover:text-zinc-300"}`} />
                  <span className="hidden lg:block ml-3 text-sm font-medium">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="p-3 border-t border-zinc-800/50">
          <Link 
            href="/onboarding"
            className="flex items-center justify-center lg:justify-start px-3 h-12 rounded-xl transition-all duration-300 w-full hover:bg-zinc-800/40 text-zinc-400 hover:text-zinc-100"
          >
            <Settings className="w-5 h-5 text-zinc-500" />
            <span className="hidden lg:block ml-3 text-sm font-medium">Re-run Onboarding</span>
          </Link>
        </div>
      </motion.aside>

      {/* Mobile Sliding Sidebar Hamburger Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-40 md:hidden flex">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="absolute inset-0 bg-zinc-950/80 backdrop-blur-sm"
            />
            {/* Sidebar drawer content */}
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="w-64 bg-zinc-900 border-r border-zinc-800 h-full flex flex-col justify-between z-10 p-5 shadow-2xl"
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
                  <div className="flex items-center gap-2">
                    <Church className="w-6 h-6 text-indigo-500 animate-pulse" />
                    <span className="font-semibold text-base text-white">OneRoom OS</span>
                  </div>
                  <button onClick={() => setIsMobileMenuOpen(false)} className="p-1 text-zinc-500 hover:text-white">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex flex-col gap-2 pt-2">
                  {navItems.map((item, i) => {
                    const active = pathname === item.href;
                    return (
                      <Link 
                        key={i}
                        href={item.href}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`flex items-center px-4 h-12 rounded-xl transition-all duration-300
                          ${active ? "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20" : "hover:bg-zinc-800/40 text-zinc-400"}`}
                      >
                        <item.icon className="w-5 h-5 mr-3" />
                        <span className="text-sm font-medium">{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-zinc-800 pt-4">
                <Link 
                  href="/onboarding"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center px-4 h-12 rounded-xl hover:bg-zinc-800/40 text-zinc-400"
                >
                  <Settings className="w-5 h-5 mr-3" />
                  <span className="text-sm font-medium">Re-run Onboarding</span>
                </Link>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Center Workspace */}
      <main className="flex-1 flex flex-col relative z-10 overflow-hidden bg-gradient-to-br from-zinc-950 via-zinc-900/40 to-zinc-950">
        
        {/* Top Header */}
        <header className="h-20 flex items-center justify-between px-6 sm:px-8 border-b border-zinc-800/50 backdrop-blur-md bg-zinc-950/20">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 md:hidden rounded-xl border border-zinc-800 bg-zinc-900/50 text-zinc-400 hover:text-white"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-white">{headerTitle}</h1>
          </div>
          
          <div className="flex items-center gap-3.5">
            {/* Quick ⌘+K shortcut display for desktop */}
            <button 
              onClick={() => setIsCommandOpen(true)}
              className="hidden lg:flex items-center gap-2 bg-zinc-900/50 border border-zinc-800 hover:border-zinc-700 px-3.5 py-1.5 rounded-xl text-xs text-zinc-500 hover:text-zinc-400 transition-all font-medium"
            >
              <span>Search command...</span>
              <span className="bg-zinc-800 border border-zinc-700 px-1.5 py-0.5 rounded text-[10px]">⌘K</span>
            </button>

            {/* AI Toggle Button */}
            <button 
              onClick={() => setIsAiPanelOpen(!isAiPanelOpen)}
              className={`relative group p-2.5 rounded-full border transition-all duration-300 overflow-hidden cursor-pointer
                ${isAiPanelOpen 
                  ? "bg-indigo-600/20 border-indigo-500/80 shadow-[0_0_15px_rgba(99,102,241,0.2)] text-indigo-400" 
                  : "bg-zinc-900/60 border-zinc-800 hover:bg-indigo-500/10 hover:border-indigo-500/40 text-zinc-300"}`}
            >
              <div className="absolute inset-0 bg-indigo-500/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
              <Bot className="w-5 h-5 relative z-10" />
            </button>

            {/* Active User Role Badge */}
            <span className="hidden sm:inline bg-indigo-500/10 border border-indigo-500/25 px-2.5 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider text-indigo-400">
              {activeRole.replace("_", " ")}
            </span>

            {/* Sign Out Button */}
            <button 
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="flex items-center gap-1.5 bg-zinc-900/60 border border-zinc-800 hover:border-zinc-700 hover:text-white px-3 py-1.5 rounded-xl text-[10.5px] font-bold uppercase tracking-wider text-zinc-400 transition-all cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Sign Out</span>
            </button>

            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 border-2 border-zinc-950 shadow-inner" />
          </div>
        </header>

        {/* Workspace Content */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 custom-scrollbar">
          <div className="max-w-5xl mx-auto">
            {children}
          </div>
        </div>
      </main>

      {/* Right AI Panel */}
      <AnimatePresence>
        {isAiPanelOpen && (
          <AiAssistantPanel onClose={() => setIsAiPanelOpen(false)} />
        )}
      </AnimatePresence>

      {/* Mobile Sticky Action Bar for quick access */}
      <div className="fixed bottom-0 left-0 right-0 h-16 md:hidden bg-zinc-950/80 backdrop-blur-lg border-t border-zinc-800/80 flex justify-around items-center z-20 px-6">
        {navItems.slice(0, 3).map((item, i) => {
          const active = pathname === item.href;
          return (
            <Link 
              key={i} 
              href={item.href}
              className={`flex flex-col items-center gap-1 text-[10px] font-semibold transition-all
                ${active ? "text-indigo-400" : "text-zinc-500 hover:text-zinc-300"}`}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label === "Community CRM" ? "CRM" : item.label}</span>
            </Link>
          );
        })}
        <button 
          onClick={() => setIsCommandOpen(true)}
          className="flex flex-col items-center gap-1 text-[10px] font-semibold text-zinc-500 hover:text-zinc-300"
        >
          <Bot className="w-5 h-5" />
          <span>Quick ⌘K</span>
        </button>
      </div>

    </div>
  );
}

"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Sparkles, User, Layers, ArrowRight, CornerDownLeft, Command, Settings } from "lucide-react";
import { useRouter } from "next/navigation";

interface SearchItem {
  category: "Members" | "Ministries" | "Playbooks" | "Navigation";
  title: string;
  subtitle: string;
  action: () => void;
}

export function CommandPalette({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      setQuery("");
    }
  }, [isOpen]);

  const items: SearchItem[] = [
    {
      category: "Navigation",
      title: "Go to Dashboard Home",
      subtitle: "Overview metrics, AI alerts, and feeds",
      action: () => { router.push("/"); onClose(); }
    },
    {
      category: "Navigation",
      title: "Go to Community CRM",
      subtitle: "Member directory and Planning Center migrations",
      action: () => { router.push("/crm"); onClose(); }
    },
    {
      category: "Navigation",
      title: "Go to First-Time Onboarding",
      subtitle: "Re-run the magical setup wizard",
      action: () => { router.push("/onboarding"); onClose(); }
    },
    {
      category: "Members",
      title: "Sarah Jenkins",
      subtitle: "Volunteer Leader • Worship Team",
      action: () => { router.push("/crm"); onClose(); }
    },
    {
      category: "Members",
      title: "Emily Taylor",
      subtitle: "Member • 🔴 Disengaged (Welfare check recommended)",
      action: () => { router.push("/crm"); onClose(); }
    },
    {
      category: "Ministries",
      title: "Worship Team",
      subtitle: "Ministry Workspace • 2 under-staffed shifts",
      action: () => { router.push("/crm"); onClose(); }
    },
    {
      category: "Ministries",
      title: "Kids Ministry",
      subtitle: "Ministry Workspace • 1 active roster",
      action: () => { router.push("/crm"); onClose(); }
    },
    {
      category: "Playbooks",
      title: "Draft Volunteer Coordination Playbook",
      subtitle: "Assign understaffed ministries automatically via AI",
      action: () => { router.push("/"); onClose(); }
    },
    {
      category: "Playbooks",
      title: "Draft Sunday Worship Team Preparation",
      subtitle: "Create event setup checklist and reminder schedules",
      action: () => { router.push("/"); onClose(); }
    }
  ];

  const filteredItems = items.filter(item => 
    item.title.toLowerCase().includes(query.toLowerCase()) || 
    item.subtitle.toLowerCase().includes(query.toLowerCase()) ||
    item.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] p-4">
          
          {/* Blur Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-zinc-950/80 backdrop-blur-md"
          />

          {/* Dialog Body */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.97, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -10 }}
            transition={{ type: "spring", damping: 25, stiffness: 220 }}
            className="bg-zinc-900/90 border border-zinc-800 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl relative z-10 flex flex-col backdrop-blur-2xl"
          >
            {/* Search Input Bar */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-zinc-800 bg-zinc-950/40">
              <Search className="w-5 h-5 text-zinc-500" />
              <input 
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search anything or run playbook command..."
                className="flex-1 bg-transparent text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none"
              />
              <div className="flex items-center gap-1 bg-zinc-800 text-zinc-400 px-2 py-1 rounded border border-zinc-700 text-[10px] font-semibold">
                <Command className="w-3 h-3" />
                <span>K</span>
              </div>
            </div>

            {/* Results Panel */}
            <div className="max-h-[340px] overflow-y-auto p-2 custom-scrollbar space-y-3">
              {/* Categorize items */}
              {["Navigation", "Members", "Ministries", "Playbooks"].map((cat) => {
                const catItems = filteredItems.filter(i => i.category === cat);
                if (catItems.length === 0) return null;

                return (
                  <div key={cat} className="space-y-1">
                    <div className="px-3 py-1 text-[9px] uppercase tracking-wider font-bold text-zinc-500">
                      {cat}
                    </div>
                    {catItems.map((item, idx) => (
                      <button
                        key={idx}
                        onClick={item.action}
                        className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-indigo-500/10 text-left transition-all group border border-transparent hover:border-indigo-500/20 cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-400 group-hover:text-indigo-400 group-hover:border-indigo-500/30 transition-all`}>
                            {cat === "Navigation" && <ArrowRight className="w-4 h-4" />}
                            {cat === "Members" && <User className="w-4 h-4" />}
                            {cat === "Ministries" && <Layers className="w-4 h-4" />}
                            {cat === "Playbooks" && <Sparkles className="w-4 h-4" />}
                          </div>
                          <div>
                            <h4 className="text-xs font-semibold text-zinc-200 group-hover:text-white transition-colors">
                              {item.title}
                            </h4>
                            <p className="text-[10px] text-zinc-500 group-hover:text-zinc-400 mt-0.5 transition-colors">
                              {item.subtitle}
                            </p>
                          </div>
                        </div>

                        <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1.5 text-indigo-400 text-[10px] font-medium transition-opacity">
                          <span>Run</span>
                          <CornerDownLeft className="w-3.5 h-3.5" />
                        </div>
                      </button>
                    ))}
                  </div>
                );
              })}

              {filteredItems.length === 0 && (
                <div className="text-center py-8 text-zinc-500 text-xs">
                  No matching files, members, or commands found.
                </div>
              )}
            </div>

            {/* Command Palette Footer */}
            <div className="px-4 py-3.5 border-t border-zinc-800/50 bg-zinc-950/20 flex justify-between items-center text-[10px] text-zinc-500">
              <div className="flex gap-4">
                <span>↑↓ to navigate</span>
                <span>↵ to select</span>
                <span>esc to close</span>
              </div>
              <span className="flex items-center gap-1 text-indigo-400/80 font-medium">
                <Sparkles className="w-3 h-3" /> OneRoom OS Core Commands
              </span>
            </div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

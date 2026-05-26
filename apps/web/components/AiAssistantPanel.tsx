"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { X, Mic, Send, Bot, Sparkles } from "lucide-react";

export function AiAssistantPanel({ onClose }: { onClose: () => void }) {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hi! I'm the OneRoom OS Assistant. How can I help you manage your church today?" }
  ]);
  const [input, setInput] = useState("");

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMessage = input;
    setMessages(prev => [...prev, { role: "user", content: userMessage }]);
    setInput("");
    
    try {
      // In a real app, tenantId is extracted from the auth session context on the backend.
      // For now, we will pass a placeholder or let the backend interceptor handle it.
      const response = await fetch('http://localhost:3000/ai/command', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          query: userMessage,
          tenantId: 'placeholder-tenant-id' 
        })
      });

      const data = await response.json();
      
      setMessages(prev => [...prev, { 
        role: "assistant", 
        content: data.reply || "I didn't receive a valid response." 
      }]);
    } catch (error) {
      setMessages(prev => [...prev, { 
        role: "assistant", 
        content: "Sorry, I am currently offline or unable to reach the central server." 
      }]);
    }
  };

  return (
    <motion.aside
      initial={{ x: 400, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 400, opacity: 0 }}
      transition={{ type: "spring", damping: 25, stiffness: 200 }}
      className="absolute right-0 top-0 bottom-0 w-96 bg-zinc-950/95 border-l border-zinc-800/50 backdrop-blur-2xl z-30 flex flex-col shadow-2xl"
    >
      {/* Header */}
      <div className="h-20 px-6 border-b border-zinc-800/50 flex items-center justify-between bg-zinc-900/20">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="absolute inset-0 bg-indigo-500 blur-md opacity-50 rounded-full animate-pulse" />
            <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-700 flex items-center justify-center relative z-10">
              <Bot className="w-5 h-5 text-indigo-400" />
            </div>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
              Command Center
              <Sparkles className="w-3 h-3 text-indigo-400" />
            </h2>
            <p className="text-xs text-indigo-400/80">Online & Listening</p>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="p-2 rounded-full hover:bg-zinc-800/50 text-zinc-400 hover:text-zinc-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
        {messages.map((msg, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            key={i} 
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[85%] rounded-2xl p-4 text-sm leading-relaxed shadow-sm
              ${msg.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-br-none' 
                : 'bg-zinc-900 border border-zinc-800 text-zinc-300 rounded-bl-none'
              }`}
            >
              {msg.content}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-zinc-800/50 bg-zinc-950">
        <div className="relative flex items-center bg-zinc-900 border border-zinc-800 rounded-2xl p-1 focus-within:border-indigo-500/50 focus-within:ring-1 focus-within:ring-indigo-500/50 transition-all">
          <button className="p-3 text-zinc-400 hover:text-indigo-400 transition-colors">
            <Mic className="w-5 h-5" />
          </button>
          <input 
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask AI to do anything..."
            className="flex-1 bg-transparent text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none px-2"
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim()}
            className="p-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-white rounded-xl transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        <div className="mt-3 text-center">
          <p className="text-[10px] text-zinc-600 uppercase tracking-widest font-semibold">
            Press ⌘+K to open anywhere
          </p>
        </div>
      </div>
    </motion.aside>
  );
}

"use client";

import { useState, useEffect, useRef } from "react";
import { Send, Users, Circle, MoreHorizontal } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import io from "socket.io-client";
import { useSession } from "next-auth/react";

// For development, assuming backend is on 3001
const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3001";

export function ChatPanel({ channelId, channelName }: { channelId: string, channelName: string }) {
  const { data: session } = useSession();
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [activeTypers, setActiveTypers] = useState<Set<string>>(new Set());
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());
  const socketRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: initialMessages } = useQuery({
    queryKey: ["messages", channelId],
    queryFn: async () => {
      const { data } = await api.get(`/chat/channels/${channelId}/messages`);
      return data;
    },
  });

  useEffect(() => {
    if (initialMessages) {
      setMessages(initialMessages);
    }
  }, [initialMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!session?.user) return;

    // Initialize socket connection
    const socket = io(SOCKET_URL, {
      extraHeaders: {
        "x-user-id": session.user.id,
      },
    });
    socketRef.current = socket;

    socket.emit("joinChannel", channelId);

    socket.on("newMessage", (message) => {
      setMessages((prev) => [...prev, message]);
    });

    socket.on("userTyping", ({ userId, isTyping: typingStatus }) => {
      setActiveTypers((prev) => {
        const next = new Set(prev);
        if (typingStatus) next.add(userId);
        else next.delete(userId);
        return next;
      });
    });

    socket.on("presenceUpdate", ({ userId, status }) => {
      setOnlineUsers((prev) => {
        const next = new Set(prev);
        if (status === "online") next.add(userId);
        else next.delete(userId);
        return next;
      });
    });

    return () => {
      socket.emit("leaveChannel", channelId);
      socket.disconnect();
    };
  }, [channelId, session]);

  const handleSendMessage = () => {
    if (!newMessage.trim() || !session?.user) return;
    
    socketRef.current?.emit("sendMessage", {
      channelId,
      content: newMessage,
      tenantId: (session.user as any).tenantId
    });
    
    setNewMessage("");
    socketRef.current?.emit("typing", { channelId, isTyping: false });
  };

  const handleTyping = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewMessage(e.target.value);
    if (!isTyping) {
      setIsTyping(true);
      socketRef.current?.emit("typing", { channelId, isTyping: true });
    }
    
    // Simple debounce to stop typing indicator
    setTimeout(() => {
      setIsTyping(false);
      socketRef.current?.emit("typing", { channelId, isTyping: false });
    }, 2000);
  };

  return (
    <div className="flex flex-col h-[600px] bg-zinc-900/50 backdrop-blur-md border border-zinc-800/50 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-zinc-800/50 bg-zinc-900/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/20 flex items-center justify-center">
            <Users className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h3 className="text-white font-medium">{channelName}</h3>
            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
              <Circle className="w-2 h-2 fill-emerald-500 text-emerald-500" />
              <span>{onlineUsers.size} online</span>
            </div>
          </div>
        </div>
        <button className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800/50 rounded-xl transition-colors">
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.map((msg, idx) => {
          const isCurrentUser = session?.user?.id === msg.authorId;
          
          return (
            <div key={idx} className={`flex gap-3 ${isCurrentUser ? "flex-row-reverse" : ""}`}>
              <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center shrink-0">
                <span className="text-xs font-medium text-zinc-400">
                  {msg.author?.firstName?.[0] || 'U'}
                </span>
              </div>
              <div className={`flex flex-col ${isCurrentUser ? "items-end" : "items-start"}`}>
                <div className="flex items-baseline gap-2 mb-1">
                  <span className="text-sm font-medium text-zinc-300">
                    {msg.author?.firstName || 'User'}
                  </span>
                  <span className="text-[10px] text-zinc-500">
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div className={`px-4 py-2 rounded-2xl text-sm max-w-[80%] ${
                  isCurrentUser 
                    ? "bg-indigo-600 text-white rounded-tr-sm" 
                    : "bg-zinc-800 text-zinc-200 rounded-tl-sm"
                }`}>
                  {msg.content}
                </div>
              </div>
            </div>
          );
        })}
        
        {activeTypers.size > 0 && (
          <div className="text-xs text-zinc-500 italic flex items-center gap-1">
            Someone is typing
            <span className="flex gap-0.5">
              <span className="w-1 h-1 bg-zinc-500 rounded-full animate-bounce" />
              <span className="w-1 h-1 bg-zinc-500 rounded-full animate-bounce delay-75" />
              <span className="w-1 h-1 bg-zinc-500 rounded-full animate-bounce delay-150" />
            </span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-zinc-800/50 bg-zinc-900/80">
        <div className="relative">
          <input
            type="text"
            value={newMessage}
            onChange={handleTyping}
            onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
            placeholder={`Message ${channelName}...`}
            className="w-full bg-zinc-800/50 border border-zinc-700/50 rounded-xl pl-4 pr-12 py-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-indigo-500/50 focus:bg-zinc-800 transition-all"
          />
          <button 
            onClick={handleSendMessage}
            disabled={!newMessage.trim()}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10 rounded-lg transition-colors disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

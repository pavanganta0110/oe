"use client";

import { Heart, MessageCircle, Share2, MoreHorizontal } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

interface PostProps {
  id: string;
  author: string;
  avatarInitials: string;
  timeAgo: string;
  content: string;
  mediaUrls?: string[];
  likes: number;
  comments: number;
}

export function FeedPost({ id, author, avatarInitials, timeAgo, content, mediaUrls = [], likes, comments }: PostProps) {
  const queryClient = useQueryClient();

  const reactMutation = useMutation({
    mutationFn: (type: string) => api.post(`/posts/${id}/reactions`, { type }),
    onMutate: async (newReactionType) => {
      // Optimistic update logic could go here
      await queryClient.cancelQueries({ queryKey: ["posts"] });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });

  return (
    <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800/50 rounded-2xl p-5 shadow-sm">
      
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/20 flex items-center justify-center shrink-0">
            <span className="text-sm font-medium text-indigo-400">{avatarInitials}</span>
          </div>
          <div>
            <h4 className="text-sm font-medium text-white leading-none">{author}</h4>
            <p className="text-xs text-zinc-500 mt-1">{timeAgo}</p>
          </div>
        </div>
        <button className="text-zinc-500 hover:text-white transition-colors">
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </div>

      {/* Content */}
      <div className="space-y-3 mb-4">
        <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">
          {content}
        </p>
        
        {mediaUrls.length > 0 && (
          <div className={`grid gap-2 ${mediaUrls.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
            {mediaUrls.map((url, i) => (
              <div key={i} className="relative rounded-2xl overflow-hidden border border-zinc-700/50 max-h-80">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt={`Attachment ${i}`} className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-zinc-800/50">
        <div className="flex items-center gap-2">
          <button 
            onClick={() => reactMutation.mutate("LIKE")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl transition-colors text-xs font-medium group ${
              reactMutation.isPending ? "opacity-50" : ""
            } text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10`}
          >
            <Heart className="w-4 h-4 group-hover:fill-rose-400/20" />
            {likes}
          </button>
          <button className="flex items-center gap-2 px-3 py-1.5 text-zinc-400 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-xl transition-colors text-xs font-medium">
            <MessageCircle className="w-4 h-4" />
            {comments}
          </button>
        </div>
        <button className="flex items-center gap-2 px-3 py-1.5 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50 rounded-xl transition-colors text-xs font-medium">
          <Share2 className="w-4 h-4" />
          Share
        </button>
      </div>

    </div>
  );
}

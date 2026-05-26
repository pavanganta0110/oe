"use client";

import { useState, useRef } from "react";
import { Image as ImageIcon, Video, Calendar, Smile, Send, X } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

export function CreatePostComposer() {
  const [content, setContent] = useState("");
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (data: { content: string, mediaUrls: string[] }) => api.post("/posts", data),
    onSuccess: () => {
      setContent("");
      setMediaUrls([]);
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setMediaUrls(prev => [...prev, response.data.url]);
    } catch (error) {
      console.error("Upload failed", error);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="bg-zinc-900/50 backdrop-blur-md border border-zinc-800/50 rounded-2xl p-4 shadow-sm">
      <div className="flex gap-4">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/20 flex items-center justify-center shrink-0">
          <span className="text-sm font-medium text-indigo-400">PA</span>
        </div>
        <div className="flex-1 space-y-3">
          <textarea 
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share an announcement, prayer request, or update..."
            className="w-full bg-transparent text-sm text-zinc-100 placeholder:text-zinc-500 resize-none focus:outline-none min-h-[60px]"
          />
          
          {mediaUrls.length > 0 && (
            <div className="flex gap-2 flex-wrap pt-2">
              {mediaUrls.map((url, i) => (
                <div key={i} className="relative w-16 h-16 rounded-xl overflow-hidden border border-zinc-700/50">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt="upload" className="w-full h-full object-cover" />
                  <button 
                    onClick={() => setMediaUrls(urls => urls.filter((_, idx) => idx !== i))}
                    className="absolute top-1 right-1 bg-black/50 p-0.5 rounded-full hover:bg-black/80"
                  >
                    <X className="w-3 h-3 text-white" />
                  </button>
                </div>
              ))}
            </div>
          )}
          
          <div className="flex items-center justify-between pt-3 border-t border-zinc-800/50">
            <div className="flex items-center gap-1">
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                className="hidden" 
                accept="image/*,video/*" 
              />
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="p-2 text-zinc-400 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-xl transition-colors"
              >
                <ImageIcon className="w-4 h-4" />
              </button>
              <button className="p-2 text-zinc-400 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-xl transition-colors">
                <Video className="w-4 h-4" />
              </button>
              <button className="p-2 text-zinc-400 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-xl transition-colors">
                <Calendar className="w-4 h-4" />
              </button>
              <button className="p-2 text-zinc-400 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-xl transition-colors">
                <Smile className="w-4 h-4" />
              </button>
            </div>
            
            <button 
              onClick={() => mutation.mutate({ content, mediaUrls })}
              disabled={(!content.trim() && mediaUrls.length === 0) || mutation.isPending || isUploading}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-white text-sm font-medium rounded-xl transition-colors flex items-center gap-2"
            >
              {mutation.isPending ? 'Posting...' : isUploading ? 'Uploading...' : 'Post'} <Send className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { CreatePostComposer } from "./CreatePostComposer";
import { FeedPost } from "./FeedPost";

export function CommunityFeed() {
  const { data: posts, isLoading, error } = useQuery({
    queryKey: ["posts"],
    queryFn: async () => {
      const { data } = await api.get("/posts");
      return data;
    },
  });

  return (
    <div className="lg:col-span-2 space-y-6">
      <CreatePostComposer />
      
      <div className="space-y-4">
        {isLoading ? (
          <div className="text-zinc-500 text-sm text-center py-8">Loading feed...</div>
        ) : error ? (
          <div className="text-red-400 text-sm text-center py-8">Failed to load posts</div>
        ) : posts?.length === 0 ? (
          <div className="text-zinc-500 text-sm text-center py-8">No posts yet. Be the first to share!</div>
        ) : (
          posts?.map((post: any) => (
            <FeedPost 
              key={post.id}
              id={post.id}
              author={`${post.author.firstName} ${post.author.lastName}`}
              avatarInitials={`${post.author.firstName[0]}${post.author.lastName[0]}`}
              timeAgo={new Date(post.createdAt).toLocaleDateString()} // Can use date-fns for relative time
              content={post.content}
              mediaUrls={post.mediaUrls}
              likes={post.reactions?.filter((r: any) => r.type === 'LIKE').length || 0}
              comments={post.comments?.length || 0}
            />
          ))
        )}
      </div>
    </div>
  );
}

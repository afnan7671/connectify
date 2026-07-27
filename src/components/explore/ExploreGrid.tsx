import React, { useState, useEffect } from "react";
import { Heart, MessageCircle, Bookmark, Sparkles, Filter, User } from "lucide-react";
import { MOCK_POSTS } from "../../data/mockData";
import { Post } from "../../types";

export const ExploreGrid: React.FC = () => {
  const [selectedTag, setSelectedTag] = useState("All");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [backendPosts, setBackendPosts] = useState<Post[]>(MOCK_POSTS);

  useEffect(() => {
    fetch("/api/posts")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.posts) {
          setBackendPosts(data.posts);
        }
      })
      .catch((err) => console.error("Error loading explore posts:", err));
  }, []);

  const categories = [
    "All",
    "Glassmorphism",
    "AI Art",
    "Photography",
    "Cyberpunk",
    "3D Motion",
    "Architecture",
  ];

  const exploreItems = backendPosts;

  return (
    <div className="w-full space-y-6 pb-12">
      {/* Category Pills Header */}
      <div className="flex items-center justify-between gap-4 overflow-x-auto no-scrollbar pb-2">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-pink-400" />
          <span className="text-xs font-bold text-white uppercase tracking-wider">Explore Category:</span>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedTag(cat)}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedTag === cat
                  ? "btn-insta text-white shadow-lg scale-105"
                  : "glass-card text-white/70 hover:text-white hover:bg-white/10"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Masonry Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {exploreItems.map((item, idx) => (
          <div
            key={item.id}
            onMouseEnter={() => setHoveredId(item.id)}
            onMouseLeave={() => setHoveredId(null)}
            className="relative rounded-2xl overflow-hidden glass-card border border-white/10 group cursor-pointer shadow-xl h-72"
          >
            <img
              src={item.mediaUrls[0]}
              alt={item.caption}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
            />

            {/* Dark Overlay on Hover */}
            <div
              className={`absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-4 flex flex-col justify-between transition-opacity duration-300 ${
                hoveredId === item.id ? "opacity-100" : "opacity-0"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-full bg-pink-500/30 text-pink-300 text-[10px] font-bold uppercase backdrop-blur-md">
                  {item.hashtags[0] || "#Trending"}
                </span>
                <button className="p-2 rounded-full bg-black/40 text-white hover:text-pink-400 transition-colors">
                  <Bookmark className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-white line-clamp-2">{item.caption}</p>
                <div className="flex items-center justify-between text-xs text-white/80 pt-2 border-t border-white/10">
                  <div className="flex items-center gap-2">
                    <img
                      src={item.userAvatar}
                      alt={item.username}
                      className="w-6 h-6 rounded-full object-cover"
                    />
                    <span className="font-heading font-bold text-white">{item.username}</span>
                  </div>

                  <div className="flex items-center gap-3 text-[11px] font-semibold">
                    <span className="flex items-center gap-1 text-rose-400">
                      <Heart className="w-3.5 h-3.5 fill-rose-400" /> {item.likesCount.toLocaleString()}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageCircle className="w-3.5 h-3.5" /> {item.commentsCount}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

import React, { useState, useEffect } from "react";
import { TrendingUp, UserPlus, Sparkles, Check, ExternalLink } from "lucide-react";
import { MOCK_TRENDING } from "../../data/mockData";

export const RightSidebar: React.FC = () => {
  const [followed, setFollowed] = useState<{ [key: string]: boolean }>({});
  const [creators, setCreators] = useState<Array<{ id: string; username: string; fullname: string; avatar: string; bio: string }>>([]);

  useEffect(() => {
    fetch("/api/users")
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.users) {
          setCreators(data.users);
        }
      })
      .catch((err) => console.error("Error loading creators:", err));
  }, []);

  const toggleFollow = (id: string) => {
    setFollowed((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <aside className="hidden xl:flex flex-col w-80 h-screen sticky top-0 border-l border-white/5 bg-black/10 backdrop-blur-xl p-8 space-y-6 overflow-y-auto no-scrollbar z-20">
      {/* TRENDING NOW SECTION */}
      <div className="bg-white/[0.03] rounded-2xl p-5 border border-white/10 shadow-xl space-y-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-blue-400" />
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Trending Topics</h3>
        </div>

        <div className="space-y-3">
          {MOCK_TRENDING.map((item) => (
            <div key={item.id} className="group cursor-pointer">
              <p className="text-[10px] font-medium text-gray-500">{item.category}</p>
              <p className="font-heading text-xs font-bold text-white group-hover:text-blue-400 transition-colors">
                {item.hashtag}
              </p>
              <p className="text-[10px] text-gray-500">{item.postsCount}</p>
            </div>
          ))}
        </div>
      </div>

      {/* SUGGESTED FOR YOU */}
      <div className="bg-white/[0.03] rounded-2xl p-5 border border-white/10 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Suggested For You</h3>
          <span className="text-xs font-bold text-white cursor-pointer hover:underline">See All</span>
        </div>

        <div className="space-y-4">
          {creators.slice(0, 4).map((creator) => {
            const isFollowing = followed[creator.id];
            return (
              <div key={creator.id} className="flex items-center justify-between gap-3 group">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={creator.avatar}
                    alt={creator.username}
                    className="w-10 h-10 rounded-full object-cover border border-white/10 group-hover:scale-105 transition-transform"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white truncate">@{creator.username}</p>
                    <p className="text-[10px] text-gray-500 truncate">{creator.fullname || creator.bio || "Database Creator"}</p>
                  </div>
                </div>

                <button
                  onClick={() => toggleFollow(creator.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    isFollowing
                      ? "bg-white/10 text-gray-300 border border-white/10"
                      : "text-pink-400 hover:text-pink-300"
                  }`}
                >
                  {isFollowing ? "Following" : "Follow"}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* PLATFORM METRICS WIDGET */}
      <div className="glass-panel rounded-2xl p-4 border border-purple-500/30 bg-gradient-to-br from-purple-900/20 to-pink-900/20 shadow-xl space-y-2">
        <div className="flex items-center gap-2 text-xs font-bold text-pink-300">
          <Sparkles className="w-4 h-4 text-pink-400" />
          <span>Connectify Global Status</span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-center pt-2">
          <div className="glass-card p-2 rounded-xl">
            <p className="font-heading text-base font-bold text-white">1.4M+</p>
            <p className="text-[10px] text-white/50">Active Creators</p>
          </div>
          <div className="glass-card p-2 rounded-xl">
            <p className="font-heading text-base font-bold text-emerald-400">99.99%</p>
            <p className="text-[10px] text-white/50">Network Uptime</p>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <div className="px-2 pt-2 text-[11px] text-white/40 space-y-2">
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          <a href="#about" className="hover:text-white transition-colors">About</a>
          <a href="#press" className="hover:text-white transition-colors">Press</a>
          <a href="#api" className="hover:text-white transition-colors">API</a>
          <a href="#privacy" className="hover:text-white transition-colors">Privacy</a>
          <a href="#terms" className="hover:text-white transition-colors">Terms</a>
        </div>
        <p>© 2026 Connectify by Digital Luxury Inc.</p>
      </div>
    </aside>
  );
};

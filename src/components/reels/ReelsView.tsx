import React, { useState, useRef } from "react";
import { Heart, MessageCircle, Send, Music, Disc, UserPlus, Check, Volume2, VolumeX } from "lucide-react";
import { Reel } from "../../types";
import { MOCK_REELS } from "../../data/mockData";
import { CommentDrawer } from "../feed/CommentDrawer";

export const ReelsView: React.FC = () => {
  const [reels, setReels] = useState<Reel[]>(MOCK_REELS);
  const [activeIdx, setActiveIdx] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [showComments, setShowComments] = useState(false);

  const currentReel = reels[activeIdx];

  const toggleLike = (id: string) => {
    setReels((prev) =>
      prev.map((r) => {
        if (r.id === id) {
          const isLiked = !r.isLiked;
          return {
            ...r,
            isLiked,
            likesCount: isLiked ? r.likesCount + 1 : r.likesCount - 1,
          };
        }
        return r;
      })
    );
  };

  const toggleFollow = (id: string) => {
    setReels((prev) =>
      prev.map((r) => (r.id === id ? { ...r, isFollowing: !r.isFollowing } : r))
    );
  };

  return (
    <div className="w-full flex justify-center py-2 h-[82vh] max-h-[720px]">
      <div className="relative w-full max-w-sm h-full rounded-3xl overflow-hidden glass-panel border border-white/15 shadow-2xl flex items-center justify-center bg-black">
        {/* Video Player */}
        <video
          key={currentReel.id}
          src={currentReel.videoUrl}
          autoPlay
          loop
          muted={isMuted}
          playsInline
          className="w-full h-full object-cover"
        />

        {/* Top Header Actions */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-20">
          <span className="font-heading font-bold text-sm text-white tracking-widest uppercase bg-black/40 px-3 py-1 rounded-full backdrop-blur-md">
            Reels
          </span>
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="p-2 rounded-full bg-black/50 text-white hover:bg-black/80 transition-colors"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>

        {/* Vertical Reel Scroll Indicators */}
        <div className="absolute left-3 top-1/2 -translate-y-1/2 flex flex-col gap-2 z-20">
          {reels.map((_, i) => (
            <button
              key={i}
              onClick={() => setActiveIdx(i)}
              className={`w-2 rounded-full transition-all cursor-pointer ${
                i === activeIdx ? "h-6 bg-pink-400" : "h-2 bg-white/40"
              }`}
            />
          ))}
        </div>

        {/* Right Action Sidebar */}
        <div className="absolute right-3 bottom-12 flex flex-col items-center gap-5 z-20">
          {/* Like */}
          <button
            onClick={() => toggleLike(currentReel.id)}
            className="flex flex-col items-center gap-1 group cursor-pointer"
          >
            <div className="p-3 rounded-full glass-card hover:bg-white/20 text-white transition-transform group-hover:scale-110">
              <Heart
                className={`w-6 h-6 ${
                  currentReel.isLiked ? "fill-rose-500 text-rose-500" : "text-white"
                }`}
              />
            </div>
            <span className="text-[11px] font-bold text-white shadow-md">
              {(currentReel.likesCount / 1000).toFixed(1)}k
            </span>
          </button>

          {/* Comment */}
          <button
            onClick={() => setShowComments(true)}
            className="flex flex-col items-center gap-1 group cursor-pointer"
          >
            <div className="p-3 rounded-full glass-card hover:bg-white/20 text-white transition-transform group-hover:scale-110">
              <MessageCircle className="w-6 h-6" />
            </div>
            <span className="text-[11px] font-bold text-white shadow-md">
              {currentReel.commentsCount}
            </span>
          </button>

          {/* Share */}
          <button className="flex flex-col items-center gap-1 group cursor-pointer">
            <div className="p-3 rounded-full glass-card hover:bg-white/20 text-white transition-transform group-hover:scale-110">
              <Send className="w-6 h-6" />
            </div>
            <span className="text-[11px] font-bold text-white shadow-md">
              {currentReel.sharesCount}
            </span>
          </button>

          {/* Spinning Music Disc */}
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-pink-500 to-purple-600 p-[2px] animate-spin shadow-xl">
            <img
              src={currentReel.userAvatar}
              alt="Music track"
              className="w-full h-full rounded-full object-cover border border-black"
            />
          </div>
        </div>

        {/* Bottom Creator Info & Caption */}
        <div className="absolute bottom-4 left-4 right-16 z-20 space-y-2">
          <div className="flex items-center gap-2">
            <img
              src={currentReel.userAvatar}
              alt={currentReel.username}
              className="w-9 h-9 rounded-full object-cover border border-white/30"
            />
            <span className="font-heading text-xs font-bold text-white">{currentReel.username}</span>
            <button
              onClick={() => toggleFollow(currentReel.id)}
              className={`px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer ${
                currentReel.isFollowing
                  ? "bg-white/20 text-white"
                  : "btn-insta text-white shadow-md"
              }`}
            >
              {currentReel.isFollowing ? (
                <>
                  <Check className="w-3 h-3 text-emerald-400" />
                  <span>Following</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-3 h-3" />
                  <span>Follow</span>
                </>
              )}
            </button>
          </div>

          <p className="text-xs text-white/90 line-clamp-2">{currentReel.caption}</p>

          <div className="flex items-center gap-2 text-[10px] text-white/70">
            <Music className="w-3 h-3 text-pink-400 animate-pulse" />
            <span className="truncate">{currentReel.musicTrack}</span>
          </div>
        </div>

        {/* COMMENTS DRAWER */}
        <CommentDrawer
          comments={[]}
          isOpen={showComments}
          onClose={() => setShowComments(false)}
          onAddComment={() => {}}
        />
      </div>
    </div>
  );
};

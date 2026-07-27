import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Heart,
  MessageCircle,
  Send,
  Bookmark,
  MoreHorizontal,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Pin,
  Sparkles,
  Share2,
} from "lucide-react";
import { Post } from "../../types";
import { CommentDrawer } from "./CommentDrawer";
import { useAuth } from "../../context/AuthContext";

interface PostCardProps {
  post: Post;
  onShare: (post: Post) => void;
}

export const PostCard: React.FC<PostCardProps> = ({ post, onShare }) => {
  const { token } = useAuth();
  const [isLiked, setIsLiked] = useState(post.isLiked || false);
  const [likesCount, setLikesCount] = useState(post.likesCount);
  const [isSaved, setIsSaved] = useState(post.isSaved || false);
  const [currentMediaIdx, setCurrentMediaIdx] = useState(0);
  const [showComments, setShowComments] = useState(false);
  const [commentsCount, setCommentsCount] = useState(post.commentsCount);
  const [showHeartBurst, setShowHeartBurst] = useState(false);

  const handleLikeToggle = async () => {
    const nextLiked = !isLiked;
    setIsLiked(nextLiked);
    setLikesCount((prev) => (nextLiked ? prev + 1 : Math.max(0, prev - 1)));

    if (nextLiked) {
      setShowHeartBurst(true);
      setTimeout(() => setShowHeartBurst(false), 900);
    }

    try {
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      await fetch(`/api/posts/${post.id}/like`, {
        method: "POST",
        headers,
      });
    } catch (err) {
      console.error("Error toggling post like:", err);
    }
  };

  const handleDoubleTap = () => {
    if (!isLiked) {
      handleLikeToggle();
    } else {
      setShowHeartBurst(true);
      setTimeout(() => setShowHeartBurst(false), 900);
    }
  };

  const handleAddComment = async (text: string) => {
    setCommentsCount((prev) => prev + 1);
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      await fetch(`/api/posts/${post.id}/comment`, {
        method: "POST",
        headers,
        body: JSON.stringify({ text }),
      });
    } catch (err) {
      console.error("Error adding comment:", err);
    }
  };

  const handleNextMedia = () => {
    if (currentMediaIdx < post.mediaUrls.length - 1) {
      setCurrentMediaIdx((prev) => prev + 1);
    }
  };

  const handlePrevMedia = () => {
    if (currentMediaIdx > 0) {
      setCurrentMediaIdx((prev) => prev - 1);
    }
  };

  return (
    <article className="bg-white/[0.03] border border-white/10 rounded-[32px] overflow-hidden backdrop-blur-xl shadow-2xl relative mb-8 transition-all duration-500 hover:scale-[1.01] hover:border-pink-500/30 hover:shadow-[0_20px_60px_rgba(236,72,153,0.15)]">
      {/* POST HEADER */}
      <div className="p-4 sm:p-5 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="story-ring story-ring-active">
            <img
              src={post.userAvatar}
              alt={post.username}
              className="w-10 h-10 rounded-full object-cover border border-black/50"
            />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-heading text-sm font-bold text-white hover:text-pink-300 transition-colors cursor-pointer">
                {post.username}
              </span>
              {post.userVerified && (
                <CheckCircle2 className="w-4 h-4 text-pink-400 fill-pink-500/20" />
              )}
              {post.isPinned && (
                <span className="flex items-center gap-0.5 text-[10px] font-bold text-amber-400 bg-amber-500/20 px-2 py-0.5 rounded-full ml-1">
                  <Pin className="w-3 h-3" /> Pinned
                </span>
              )}
            </div>
            {post.location && (
              <p className="text-[11px] text-white/50">{post.location}</p>
            )}
          </div>
        </div>

        <button className="p-2 rounded-full glass-card hover:bg-white/10 text-white/70 hover:text-white transition-colors cursor-pointer">
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </div>

      {/* MEDIA AREA WITH DOUBLE-TAP HEART ANIMATION */}
      <div
        onDoubleClick={handleDoubleTap}
        className="relative w-full aspect-[4/3] bg-black/60 overflow-hidden group select-none cursor-pointer"
      >
        <img
          src={post.mediaUrls[currentMediaIdx]}
          alt="Post media"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
        />

        {/* Double Tap Heart Burst Animation */}
        <AnimatePresence>
          {showHeartBurst && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: [0.5, 1.4, 1], opacity: [0.8, 1, 0] }}
              exit={{ scale: 1.5, opacity: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="absolute inset-0 flex items-center justify-center pointer-events-none z-30"
            >
              <Heart className="w-24 h-24 text-rose-500 fill-rose-500 filter drop-shadow-[0_0_20px_rgba(244,63,94,0.8)]" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Carousel Navigation Arrows */}
        {post.mediaUrls.length > 1 && (
          <>
            {currentMediaIdx > 0 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrevMedia();
                }}
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 text-white/90 hover:bg-black/80 transition-colors z-20"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            {currentMediaIdx < post.mediaUrls.length - 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleNextMedia();
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 text-white/90 hover:bg-black/80 transition-colors z-20"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            )}

            {/* Pagination Dots */}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-20 bg-black/40 px-3 py-1 rounded-full backdrop-blur-md">
              {post.mediaUrls.map((_, idx) => (
                <div
                  key={idx}
                  className={`w-1.5 h-1.5 rounded-full transition-all ${
                    idx === currentMediaIdx
                      ? "bg-pink-400 w-4"
                      : "bg-white/40"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* POST ACTION BUTTONS */}
      <div className="p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Like Button */}
            <button
              onClick={handleLikeToggle}
              className={`p-2 rounded-full transition-all duration-200 cursor-pointer ${
                isLiked
                  ? "text-rose-500 scale-110"
                  : "text-white/80 hover:text-white hover:bg-white/5"
              }`}
            >
              <Heart className={`w-6 h-6 ${isLiked ? "fill-rose-500" : ""}`} />
            </button>

            {/* Comment Button */}
            <button
              onClick={() => setShowComments(true)}
              className="p-2 rounded-full text-white/80 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            >
              <MessageCircle className="w-6 h-6" />
            </button>

            {/* Share Button */}
            <button
              onClick={() => onShare(post)}
              className="p-2 rounded-full text-white/80 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
            >
              <Send className="w-6 h-6" />
            </button>
          </div>

          {/* Bookmark Button */}
          <button
            onClick={() => setIsSaved(!isSaved)}
            className={`p-2 rounded-full transition-colors cursor-pointer ${
              isSaved
                ? "text-pink-400"
                : "text-white/80 hover:text-white hover:bg-white/5"
            }`}
          >
            <Bookmark className={`w-6 h-6 ${isSaved ? "fill-pink-400" : ""}`} />
          </button>
        </div>

        {/* LIKES COUNTER */}
        <p className="font-heading text-xs font-bold text-white tracking-wide">
          {likesCount.toLocaleString()} likes
        </p>

        {/* CAPTION & HASHTAGS */}
        <div className="text-xs text-white/90 leading-relaxed space-y-1">
          <p>
            <span className="font-heading font-bold text-white mr-2">
              {post.username}
            </span>
            {post.caption}
          </p>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {post.hashtags.map((tag, idx) => (
              <span
                key={idx}
                className="text-pink-400 font-medium hover:underline cursor-pointer"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* VIEW COMMENTS LINK */}
        <button
          onClick={() => setShowComments(true)}
          className="text-xs font-semibold text-white/50 hover:text-white/80 transition-colors pt-1 cursor-pointer"
        >
          View all {commentsCount} comments
        </button>

        {/* TIMESTAMP */}
        <p className="text-[10px] uppercase font-semibold text-white/40 tracking-wider">
          {post.timestamp}
        </p>
      </div>

      {/* COMMENTS DRAWER */}
      <CommentDrawer
        comments={post.comments}
        isOpen={showComments}
        onClose={() => setShowComments(false)}
        onAddComment={(text) => {
          handleAddComment(text);
        }}
      />
    </article>
  );
};

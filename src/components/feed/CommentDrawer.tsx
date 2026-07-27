import React, { useState } from "react";
import { X, Send, Heart, Smile, Sparkles, AlertTriangle, Pin } from "lucide-react";
import { Comment } from "../../types";

interface CommentDrawerProps {
  comments: Comment[];
  isOpen: boolean;
  onClose: () => void;
  onAddComment: (text: string) => void;
}

export const CommentDrawer: React.FC<CommentDrawerProps> = ({
  comments,
  isOpen,
  onClose,
  onAddComment,
}) => {
  const [commentList, setCommentList] = useState<Comment[]>(comments);
  const [newCommentText, setNewCommentText] = useState("");
  const [isCheckingToxicity, setIsCheckingToxicity] = useState(false);
  const [toxicityWarning, setToxicityWarning] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    setIsCheckingToxicity(true);
    setToxicityWarning(null);

    try {
      const res = await fetch("/api/ai/toxic-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: newCommentText }),
      });
      const data = await res.json();

      if (!data.safe && data.warningMessage) {
        setToxicityWarning(data.warningMessage);
        setIsCheckingToxicity(false);
        return;
      }
    } catch {
      // safe fallback
    }

    setIsCheckingToxicity(false);

    const newComment: Comment = {
      id: `c_${Date.now()}`,
      userId: "u_me",
      username: "alex_vance",
      userAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80",
      text: newCommentText,
      timestamp: "Just now",
      likesCount: 0,
      isLiked: false,
    };

    setCommentList([newComment, ...commentList]);
    onAddComment(newCommentText);
    setNewCommentText("");
  };

  const toggleLikeComment = (id: string) => {
    setCommentList((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          const isLiked = !c.isLiked;
          return {
            ...c,
            isLiked,
            likesCount: isLiked ? c.likesCount + 1 : c.likesCount - 1,
          };
        }
        return c;
      })
    );
  };

  return (
    <div className="fixed inset-0 z-[90] bg-black/80 backdrop-blur-md flex justify-end animate-in fade-in">
      <div className="w-full max-w-md h-full bg-[#0c0d12] border-l border-white/10 p-6 flex flex-col justify-between shadow-2xl relative">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div className="flex items-center gap-2">
            <h3 className="font-heading font-bold text-base text-white">Comments</h3>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-300">
              {commentList.length}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full glass-card hover:bg-white/10 text-white/80 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* AI Toxicity Alert Banner */}
        {toxicityWarning && (
          <div className="my-2 p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2 animate-shake">
            <AlertTriangle className="w-4 h-4 flex-shrink-0 text-rose-400" />
            <span>{toxicityWarning}</span>
          </div>
        )}

        {/* Comment List */}
        <div className="flex-1 overflow-y-auto no-scrollbar py-4 space-y-4">
          {commentList.length === 0 ? (
            <div className="text-center py-12 text-white/40 text-xs">
              No comments yet. Be the first to start the conversation! ✨
            </div>
          ) : (
            commentList.map((c) => (
              <div key={c.id} className="space-y-2">
                <div className="flex items-start justify-between gap-3 group">
                  <div className="flex items-start gap-3">
                    <img
                      src={c.userAvatar}
                      alt={c.username}
                      className="w-8 h-8 rounded-full object-cover border border-white/10 mt-0.5"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-heading text-xs font-bold text-white">{c.username}</span>
                        {c.isPinned && (
                          <span className="flex items-center gap-0.5 text-[9px] font-semibold text-amber-400 bg-amber-500/20 px-1.5 py-0.2 rounded">
                            <Pin className="w-2.5 h-2.5" /> Pinned
                          </span>
                        )}
                        <span className="text-[10px] text-white/40">{c.timestamp}</span>
                      </div>
                      <p className="text-xs text-white/80 mt-1 leading-relaxed">{c.text}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => toggleLikeComment(c.id)}
                    className="flex flex-col items-center text-white/40 hover:text-rose-400 transition-colors"
                  >
                    <Heart className={`w-3.5 h-3.5 ${c.isLiked ? "fill-rose-500 text-rose-500" : ""}`} />
                    <span className="text-[9px] font-semibold">{c.likesCount}</span>
                  </button>
                </div>

                {/* Nested Replies */}
                {c.replies && c.replies.length > 0 && (
                  <div className="ml-10 space-y-2 border-l-2 border-white/10 pl-3 pt-1">
                    {c.replies.map((reply) => (
                      <div key={reply.id} className="flex items-start gap-2.5">
                        <img
                          src={reply.userAvatar}
                          alt={reply.username}
                          className="w-6 h-6 rounded-full object-cover"
                        />
                        <div>
                          <span className="font-heading text-[11px] font-bold text-white">{reply.username}</span>
                          <p className="text-[11px] text-white/70">{reply.text}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSubmit} className="pt-3 border-t border-white/10 space-y-2">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newCommentText}
              onChange={(e) => setNewCommentText(e.target.value)}
              placeholder="Add a comment with AI safety check..."
              className="flex-1 glass-input px-4 py-2.5 rounded-full text-xs text-white placeholder-white/40 focus:border-pink-400"
            />
            <button
              type="submit"
              disabled={isCheckingToxicity}
              className="p-2.5 rounded-full btn-insta text-white shadow-lg cursor-pointer hover:scale-105 transition-transform"
            >
              {isCheckingToxicity ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </button>
          </div>
          <p className="text-[10px] text-white/40 flex items-center gap-1 pl-2">
            <Sparkles className="w-3 h-3 text-pink-400" /> Powered by Connectify AI Toxicity Filter
          </p>
        </form>
      </div>
    </div>
  );
};

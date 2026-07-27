import React, { useState } from "react";
import {
  X,
  UploadCloud,
  Sparkles,
  MapPin,
  Smile,
  Calendar,
  Image as ImageIcon,
  Wand2,
  Check,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { Post } from "../../types";

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPostCreated: (post: Post) => void;
}

export const CreatePostModal: React.FC<CreatePostModalProps> = ({
  isOpen,
  onClose,
  onPostCreated,
}) => {
  const { user, token } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mediaPreview, setMediaPreview] = useState<string>(
    "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1000&auto=format&fit=crop&q=80"
  );
  const [caption, setCaption] = useState("");
  const [hashtags, setHashtags] = useState<string[]>(["#Connectify", "#CreatorEconomy"]);
  const [location, setLocation] = useState("Tokyo, Japan");
  const [selectedFilter, setSelectedFilter] = useState("none");
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [promptTopic, setPromptTopic] = useState("");
  const [showAiInput, setShowAiInput] = useState(false);

  if (!isOpen) return null;

  const filters = [
    { id: "none", label: "Normal" },
    { id: "cyberpunk", label: "Cyberpunk", style: "hue-rotate-90 contrast-125" },
    { id: "vintage", label: "Vintage", style: "sepia-50 contrast-110" },
    { id: "dramatic", label: "Dramatic", style: "contrast-150 saturate-150" },
    { id: "noir", label: "Monochrome", style: "grayscale contrast-125" },
  ];

  const handleAiCaptionGenerate = async () => {
    setIsGeneratingAi(true);
    try {
      const res = await fetch("/api/ai/caption", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: promptTopic || "glass reflections and neon sunset in the city",
          tone: "aesthetic & inspiring",
        }),
      });
      const data = await res.json();
      if (data.caption) {
        setCaption(data.caption);
      }
      if (data.suggestedHashtags) {
        setHashtags(data.suggestedHashtags);
      }
    } catch {
      setCaption("✨ Chasing digital horizons where code meets art. #Connectify #DigitalLuxury");
    } finally {
      setIsGeneratingAi(false);
      setShowAiInput(false);
    }
  };

  const handlePublish = async () => {
    setIsSubmitting(true);
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch("/api/posts", {
        method: "POST",
        headers,
        body: JSON.stringify({
          caption: caption || "Creating moments on Connectify ✨",
          location: location || "Global Network",
          mediaUrls: [mediaPreview],
          hashtags: hashtags,
        }),
      });

      const data = await res.json();
      if (data.success && data.post) {
        onPostCreated(data.post);
      } else {
        const newPost: Post = {
          id: `p_${Date.now()}`,
          userId: user?.id || "u_me",
          username: user?.username || "alex_vance",
          userAvatar:
            user?.avatar ||
            "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80",
          userVerified: user?.verified,
          location: location || "Global Network",
          caption: caption || "Creating moments on Connectify ✨",
          hashtags: hashtags,
          mediaUrls: [mediaPreview],
          mediaType: "image",
          likesCount: 1,
          commentsCount: 0,
          sharesCount: 0,
          isLiked: true,
          timestamp: "Just now",
          comments: [],
        };
        onPostCreated(newPost);
      }
    } catch (err) {
      console.error("Error publishing post:", err);
    } finally {
      setIsSubmitting(false);
      onClose();
    }
  };

  const handleFileDrop = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setMediaPreview(url);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-2xl flex items-center justify-center p-4 sm:p-6 animate-in fade-in">
      <div className="w-full max-w-3xl glass-panel rounded-3xl border border-white/15 shadow-2xl overflow-hidden flex flex-col md:flex-row h-[85vh] max-h-[650px] relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-50 p-2 rounded-full glass-card hover:bg-white/20 text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* LEFT MEDIA PREVIEW & FILTERS */}
        <div className="w-full md:w-1/2 bg-black/80 p-6 flex flex-col justify-between relative border-b md:border-b-0 md:border-r border-white/10">
          <div className="flex-1 relative rounded-2xl overflow-hidden flex items-center justify-center border border-white/10 group">
            <img
              src={mediaPreview}
              alt="Upload preview"
              className={`w-full h-full object-cover transition-all ${
                filters.find((f) => f.id === selectedFilter)?.style || ""
              }`}
            />

            {/* Change Media Upload Trigger */}
            <label className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center gap-2 cursor-pointer transition-opacity">
              <UploadCloud className="w-10 h-10 text-pink-400" />
              <span className="text-xs font-semibold text-white">Click or Drop Media</span>
              <input type="file" accept="image/*,video/*" onChange={handleFileDrop} className="hidden" />
            </label>
          </div>

          {/* Filters Selector */}
          <div className="pt-4 space-y-2">
            <p className="text-[10px] uppercase font-bold text-white/50 tracking-wider">Aesthetic Filters</p>
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {filters.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setSelectedFilter(f.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    selectedFilter === f.id
                      ? "btn-insta text-white shadow-lg"
                      : "bg-white/10 text-white/70 hover:bg-white/20"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT CAPTION & AI ASSISTANT */}
        <div className="w-full md:w-1/2 p-6 flex flex-col justify-between bg-[#0c0d12]/90 space-y-4 overflow-y-auto no-scrollbar">
          <div className="space-y-4">
            {/* User Info Header */}
            <div className="flex items-center gap-3">
              <img
                src={user?.avatar}
                alt={user?.name}
                className="w-9 h-9 rounded-full object-cover border border-white/20"
              />
              <div>
                <p className="font-heading text-xs font-bold text-white">{user?.name}</p>
                <p className="text-[10px] text-pink-400 font-medium">@{user?.username}</p>
              </div>
            </div>

            {/* Caption Textarea */}
            <div className="relative">
              <textarea
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Write a caption or let AI craft one for you..."
                rows={4}
                className="w-full glass-input p-3 rounded-2xl text-xs text-white placeholder-white/40 focus:border-pink-400 resize-none"
              />

              {/* AI Caption Generator Trigger */}
              <button
                onClick={() => setShowAiInput(!showAiInput)}
                className="absolute right-3 bottom-3 px-2.5 py-1 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 text-white text-[10px] font-bold flex items-center gap-1 shadow-lg hover:scale-105 transition-transform cursor-pointer"
              >
                <Sparkles className="w-3 h-3" /> AI Generator
              </button>
            </div>

            {/* AI Generator Prompt Panel */}
            {showAiInput && (
              <div className="p-3 rounded-2xl bg-purple-900/30 border border-pink-400/30 space-y-2 animate-in fade-in">
                <p className="text-[11px] font-bold text-pink-300 flex items-center gap-1">
                  <Wand2 className="w-3.5 h-3.5 text-pink-400" /> Topic or Image Description:
                </p>
                <input
                  type="text"
                  value={promptTopic}
                  onChange={(e) => setPromptTopic(e.target.value)}
                  placeholder="e.g. Cyberpunk architecture in Tokyo"
                  className="w-full glass-input px-3 py-2 rounded-xl text-xs text-white placeholder-white/40"
                />
                <button
                  onClick={handleAiCaptionGenerate}
                  disabled={isGeneratingAi}
                  className="w-full py-2 rounded-xl btn-insta text-white text-xs font-bold flex items-center justify-center gap-1 shadow-md"
                >
                  {isGeneratingAi ? (
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" /> Generate Caption & Hashtags
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Location & Extras */}
            <div className="space-y-2">
              <div className="flex items-center gap-2 glass-input px-3 py-2 rounded-xl text-xs text-white">
                <MapPin className="w-4 h-4 text-pink-400" />
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Add Location..."
                  className="bg-transparent outline-none w-full text-xs text-white placeholder-white/40"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 border-t border-white/10 flex items-center justify-between">
            <span className="text-[10px] text-white/40">Ready to share globally</span>
            <button
              onClick={handlePublish}
              className="px-6 py-2.5 rounded-xl btn-insta text-white text-xs font-heading font-bold shadow-xl hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" /> Share Post
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

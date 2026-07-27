import React, { useState, useEffect, useRef } from "react";
import {
  Plus,
  X,
  ChevronLeft,
  ChevronRight,
  Send,
  Volume2,
  VolumeX,
  Heart,
  Camera,
  Type,
  Image as ImageIcon,
  Sparkles,
  RotateCcw,
  Check,
  Smile,
  MapPin,
  Clock,
  Sliders,
  Download,
  Film
} from "lucide-react";
import { Story } from "../../types";
import { MOCK_STORIES } from "../../data/mockData";
import { useAuth } from "../../context/AuthContext";

interface FilterOption {
  id: string;
  name: string;
  css: string;
}

const FILTERS: FilterOption[] = [
  { id: "normal", name: "Normal", css: "none" },
  { id: "cyberpunk", name: "Cyberpunk", css: "hue-rotate(270deg) contrast(125%) saturate(140%)" },
  { id: "noir", name: "Noir Film", css: "grayscale(100%) contrast(150%) brightness(90%)" },
  { id: "golden", name: "Golden Sunset", css: "sepia(60%) contrast(110%) brightness(110%) saturate(130%)" },
  { id: "neon", name: "Neon Pulse", css: "saturate(200%) hue-rotate(180deg) contrast(130%)" },
  { id: "retro", name: "Retro Vibe", css: "sepia(30%) saturate(160%) contrast(105%)" },
];

const STICKER_EMOJIS = ["🔥", "✨", "👑", "💎", "📸", "🚀", "❤️", "⚡", "🌟", "🎉"];

const TEXT_GRADIENTS = [
  { id: "cyber", name: "Cyber Violet", class: "bg-gradient-to-br from-purple-900 via-indigo-900 to-pink-900" },
  { id: "sunset", name: "Neon Sunset", class: "bg-gradient-to-br from-amber-600 via-rose-600 to-purple-800" },
  { id: "emerald", name: "Emerald Glow", class: "bg-gradient-to-br from-emerald-900 via-teal-800 to-cyan-950" },
  { id: "crimson", name: "Crimson Fire", class: "bg-gradient-to-br from-red-900 via-rose-800 to-orange-950" },
  { id: "midnight", name: "Midnight Abyss", class: "bg-gradient-to-br from-slate-950 via-zinc-900 to-neutral-950" },
];

export const StoriesBar: React.FC = () => {
  const { user } = useAuth();
  const [stories, setStories] = useState<Story[]>(MOCK_STORIES);
  const [activeStoryIdx, setActiveStoryIdx] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [replyText, setReplyText] = useState("");

  // Create Story Modal state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [createMode, setCreateMode] = useState<"camera" | "text" | "upload">("camera");

  // Camera & Capture state
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<string>("normal");
  const [activeStickers, setActiveStickers] = useState<string[]>([]);
  const [showLocationTag, setShowLocationTag] = useState(true);
  const [showTimestampTag, setShowTimestampTag] = useState(true);
  const [captionText, setCaptionText] = useState("");

  // Text Story Mode state
  const [textStoryContent, setTextStoryContent] = useState("");
  const [selectedBg, setSelectedBg] = useState(TEXT_GRADIENTS[0]);

  // Upload Media state
  const [uploadedMedia, setUploadedMedia] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Story Viewing Progress Timer
  useEffect(() => {
    if (activeStoryIdx === null) {
      setProgress(0);
      return;
    }

    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          if (activeStoryIdx < stories.length - 1) {
            setActiveStoryIdx(activeStoryIdx + 1);
            return 0;
          } else {
            setActiveStoryIdx(null);
            return 0;
          }
        }
        return prev + 2; // ~5 sec per story
      });
    }, 100);

    return () => clearInterval(timer);
  }, [activeStoryIdx, stories.length]);

  // Start Camera Stream when camera tab is active in modal
  useEffect(() => {
    if (isCreateOpen && createMode === "camera" && !capturedImage) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [isCreateOpen, createMode, capturedImage]);

  const startCamera = async () => {
    setCameraError(null);
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 1080 }, height: { ideal: 1920 } },
          audio: false,
        });
        setCameraStream(stream);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } else {
        setCameraError("Camera is not supported on this browser device.");
      }
    } catch (err: any) {
      console.warn("Camera access denied or error:", err);
      setCameraError("Camera access denied or unavailable. You can use Text or Upload mode!");
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach((track) => track.stop());
      setCameraStream(null);
    }
  };

  // Capture Photo from Live Video
  const handleCapturePhoto = () => {
    if (!videoRef.current) return;

    const video = videoRef.current;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 720;
    canvas.height = video.videoHeight || 1280;
    const ctx = canvas.getContext("2d");

    if (ctx) {
      // Apply active CSS filter to canvas context if available
      const filterObj = FILTERS.find((f) => f.id === activeFilter);
      if (filterObj && filterObj.css !== "none") {
        ctx.filter = filterObj.css;
      }

      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/png");
      setCapturedImage(dataUrl);
      stopCamera();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setUploadedMedia(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleSticker = (emoji: string) => {
    if (activeStickers.includes(emoji)) {
      setActiveStickers(activeStickers.filter((s) => s !== emoji));
    } else {
      setActiveStickers([...activeStickers, emoji]);
    }
  };

  // Publish New Story
  const handlePublishStory = () => {
    let finalMediaUrl = "";

    if (createMode === "camera" && capturedImage) {
      finalMediaUrl = capturedImage;
    } else if (createMode === "upload" && uploadedMedia) {
      finalMediaUrl = uploadedMedia;
    } else if (createMode === "text" && textStoryContent) {
      // Generate Canvas Image for Text Story
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1920;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        // Draw Gradient Background
        const grad = ctx.createLinearGradient(0, 0, 1080, 1920);
        grad.addColorStop(0, "#4c1d95");
        grad.addColorStop(0.5, "#312e81");
        grad.addColorStop(1, "#831843");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 1080, 1920);

        // Draw Text Content
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "bold 64px 'Helvetica Neue', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        const lines = textStoryContent.split("\n");
        let startY = 1920 / 2 - (lines.length - 1) * 40;
        lines.forEach((line, i) => {
          ctx.fillText(line, 1080 / 2, startY + i * 80);
        });

        // Add branding
        ctx.font = "bold 32px sans-serif";
        ctx.fillStyle = "rgba(255,255,255,0.6)";
        ctx.fillText("✨ CONNECTIFY STORY", 1080 / 2, 1750);

        finalMediaUrl = canvas.toDataURL("image/png");
      }
    }

    if (!finalMediaUrl) return;

    const newStory: Story = {
      id: `story_new_${Date.now()}`,
      userId: user?.id || "u_me",
      username: user?.username || "you",
      userAvatar: user?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
      mediaUrl: finalMediaUrl,
      type: "image",
      timestamp: "Just now",
      hasUnseen: true,
    };

    setStories([newStory, ...stories]);
    closeCreateModal();

    // Automatically view the newly published story
    setActiveStoryIdx(0);
    setProgress(0);
  };

  const closeCreateModal = () => {
    stopCamera();
    setIsCreateOpen(false);
    setCapturedImage(null);
    setUploadedMedia(null);
    setTextStoryContent("");
    setCaptionText("");
    setActiveStickers([]);
  };

  const handleOpenStory = (index: number) => {
    setActiveStoryIdx(index);
    setProgress(0);
    setStories((prev) =>
      prev.map((s, i) => (i === index ? { ...s, hasUnseen: false } : s))
    );
  };

  const handlePrev = () => {
    if (activeStoryIdx !== null && activeStoryIdx > 0) {
      setActiveStoryIdx(activeStoryIdx - 1);
      setProgress(0);
    }
  };

  const handleNext = () => {
    if (activeStoryIdx !== null && activeStoryIdx < stories.length - 1) {
      setActiveStoryIdx(activeStoryIdx + 1);
      setProgress(0);
    } else {
      setActiveStoryIdx(null);
    }
  };

  const currentStory = activeStoryIdx !== null ? stories[activeStoryIdx] : null;

  return (
    <div className="w-full">
      {/* STORIES HORIZONTAL TRAY */}
      <div className="h-32 flex items-center px-6 space-x-6 overflow-x-auto no-scrollbar border border-white/10 bg-black/10 backdrop-blur-sm rounded-[32px] shadow-2xl mb-8">
        {/* Your Story (+) Camera Button */}
        <div
          onClick={() => setIsCreateOpen(true)}
          className="flex flex-col items-center gap-2 cursor-pointer group flex-shrink-0"
        >
          <div className="relative w-16 h-16 rounded-full p-[3px] bg-gradient-to-tr from-pink-500 via-rose-500 to-purple-600 ring-2 ring-offset-2 ring-offset-[#050505] group-hover:scale-105 transition-transform">
            <img
              src={user?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80"}
              alt="Your story"
              className="w-full h-full rounded-full object-cover border-2 border-[#050505]"
            />
            <div className="absolute bottom-0 right-0 w-5 h-5 bg-gradient-to-tr from-pink-500 to-rose-500 rounded-full flex items-center justify-center border-2 border-[#050505] text-white shadow-lg">
              <Camera className="w-3 h-3" />
            </div>
          </div>
          <span className="text-[10px] font-bold text-pink-400 uppercase tracking-widest group-hover:text-white truncate w-16 text-center">
            + Add Story
          </span>
        </div>

        {/* Story Items */}
        {stories.map((story, idx) => (
          <div
            key={story.id}
            onClick={() => handleOpenStory(idx)}
            className="flex flex-col items-center gap-2 cursor-pointer group flex-shrink-0"
          >
            <div
              className={`w-16 h-16 rounded-full p-[3px] ${
                story.hasUnseen
                  ? "bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600"
                  : "bg-white/20"
              } transition-transform group-hover:scale-105`}
            >
              <img
                src={story.userAvatar}
                alt={story.username}
                className="w-full h-full rounded-full object-cover border-2 border-[#050505]"
              />
            </div>
            <span className="text-[10px] text-gray-400 group-hover:text-white truncate w-16 text-center">
              {story.username}
            </span>
          </div>
        ))}
      </div>

      {/* CREATE STORY CAMERA STUDIO MODAL */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-[120] bg-black/95 backdrop-blur-3xl flex items-center justify-center p-2 sm:p-6 animate-in fade-in">
          {/* Top Close Button */}
          <button
            onClick={closeCreateModal}
            className="absolute top-6 right-6 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white z-50 cursor-pointer transition-colors border border-white/20"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Main Studio Frame */}
          <div className="relative w-full max-w-sm h-[85vh] rounded-[36px] overflow-hidden glass-panel border border-white/20 shadow-2xl flex flex-col justify-between bg-black">
            {/* Top Navigation Tabs */}
            <div className="p-4 bg-gradient-to-b from-black/80 via-black/40 to-transparent z-30 flex items-center justify-between">
              <div className="flex bg-white/10 p-1 rounded-full border border-white/10 text-xs">
                <button
                  onClick={() => setCreateMode("camera")}
                  className={`px-3 py-1.5 rounded-full flex items-center gap-1.5 font-bold transition-all ${
                    createMode === "camera"
                      ? "bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow"
                      : "text-white/60 hover:text-white"
                  }`}
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Camera</span>
                </button>
                <button
                  onClick={() => setCreateMode("text")}
                  className={`px-3 py-1.5 rounded-full flex items-center gap-1.5 font-bold transition-all ${
                    createMode === "text"
                      ? "bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow"
                      : "text-white/60 hover:text-white"
                  }`}
                >
                  <Type className="w-3.5 h-3.5" />
                  <span>Text</span>
                </button>
                <button
                  onClick={() => setCreateMode("upload")}
                  className={`px-3 py-1.5 rounded-full flex items-center gap-1.5 font-bold transition-all ${
                    createMode === "upload"
                      ? "bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow"
                      : "text-white/60 hover:text-white"
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Media</span>
                </button>
              </div>
            </div>

            {/* LIVE CAMERA CONTENT AREA */}
            <div className="relative flex-1 overflow-hidden flex items-center justify-center bg-black">
              {createMode === "camera" && (
                <>
                  {capturedImage ? (
                    /* Captured Preview */
                    <img
                      src={capturedImage}
                      alt="Captured Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : cameraError ? (
                    /* Camera Error / Fallback */
                    <div className="p-6 text-center text-white/80 space-y-4">
                      <div className="w-16 h-16 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center mx-auto border border-rose-500/30">
                        <Camera className="w-8 h-8" />
                      </div>
                      <p className="text-xs font-semibold">{cameraError}</p>
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-xs font-bold border border-white/20"
                      >
                        Upload Photo Instead
                      </button>
                    </div>
                  ) : (
                    /* Live Video Stream */
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      style={{
                        filter: FILTERS.find((f) => f.id === activeFilter)?.css || "none",
                      }}
                      className="w-full h-full object-cover"
                    />
                  )}
                </>
              )}

              {/* TEXT STORY MODE */}
              {createMode === "text" && (
                <div
                  className={`w-full h-full ${selectedBg.class} flex flex-col justify-center items-center p-6 text-center relative transition-all duration-300`}
                >
                  <textarea
                    value={textStoryContent}
                    onChange={(e) => setTextStoryContent(e.target.value)}
                    placeholder="Type your story..."
                    rows={4}
                    className="w-full bg-transparent text-white font-heading font-extrabold text-2xl sm:text-3xl placeholder-white/40 text-center outline-none resize-none"
                  />
                </div>
              )}

              {/* UPLOAD MEDIA MODE */}
              {createMode === "upload" && (
                <div className="w-full h-full flex flex-col items-center justify-center p-6">
                  {uploadedMedia ? (
                    <img
                      src={uploadedMedia}
                      alt="Uploaded media"
                      style={{
                        filter: FILTERS.find((f) => f.id === activeFilter)?.css || "none",
                      }}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full h-64 border-2 border-dashed border-white/20 rounded-3xl flex flex-col items-center justify-center cursor-pointer hover:border-pink-400 transition-colors bg-white/5 space-y-3"
                    >
                      <ImageIcon className="w-10 h-10 text-pink-400" />
                      <p className="text-xs font-bold text-white">Click to select photo/video</p>
                      <p className="text-[10px] text-white/50">Supports PNG, JPG, MP4</p>
                    </div>
                  )}
                </div>
              )}

              {/* OVERLAY BADGES & STICKERS */}
              <div className="absolute top-16 left-4 right-4 z-20 space-y-2 pointer-events-none">
                {showLocationTag && (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white text-[11px] font-bold shadow-lg">
                    <MapPin className="w-3 h-3 text-pink-400" />
                    <span>Tokyo, Japan ⚡</span>
                  </div>
                )}
                {showTimestampTag && (
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white text-[11px] font-bold shadow-lg ml-2">
                    <Clock className="w-3 h-3 text-rose-400" />
                    <span>LIVE STORIES</span>
                  </div>
                )}
                {/* Active Stickers Display */}
                {activeStickers.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {activeStickers.map((stk, i) => (
                      <span key={i} className="text-3xl animate-bounce">
                        {stk}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* CAPTION TEXT OVERLAY */}
              {captionText && (
                <div className="absolute bottom-28 left-4 right-4 z-20 text-center">
                  <span className="inline-block px-4 py-2 rounded-2xl bg-black/70 backdrop-blur-md border border-white/20 text-white font-bold text-sm shadow-2xl">
                    {captionText}
                  </span>
                </div>
              )}
            </div>

            {/* REAL-TIME FILTER BAR & STICKER SELECTOR */}
            <div className="p-4 bg-gradient-to-t from-black via-black/90 to-transparent z-30 space-y-3">
              {/* Filter Selector (for camera / upload modes) */}
              {(createMode === "camera" || createMode === "upload") && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-bold text-white/70 uppercase tracking-widest px-1">
                    <span className="flex items-center gap-1">
                      <Sliders className="w-3 h-3 text-pink-400" /> Real-time Filter
                    </span>
                    <span className="text-pink-400">
                      {FILTERS.find((f) => f.id === activeFilter)?.name}
                    </span>
                  </div>
                  <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
                    {FILTERS.map((f) => (
                      <button
                        key={f.id}
                        onClick={() => setActiveFilter(f.id)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                          activeFilter === f.id
                            ? "bg-pink-500 text-white border-pink-400 shadow-[0_0_12px_rgba(236,72,153,0.5)]"
                            : "bg-white/10 text-white/70 border-white/10 hover:text-white"
                        }`}
                      >
                        {f.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Text Background Selector (for Text Mode) */}
              {createMode === "text" && (
                <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
                  {TEXT_GRADIENTS.map((bg) => (
                    <button
                      key={bg.id}
                      onClick={() => setSelectedBg(bg)}
                      className={`w-8 h-8 rounded-full ${bg.class} border-2 transition-transform ${
                        selectedBg.id === bg.id ? "scale-110 border-white shadow-lg" : "border-transparent"
                      }`}
                    />
                  ))}
                </div>
              )}

              {/* EMOJI STICKERS QUICK BAR */}
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
                {STICKER_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => toggleSticker(emoji)}
                    className={`text-lg p-1.5 rounded-xl transition-transform ${
                      activeStickers.includes(emoji)
                        ? "bg-white/30 scale-125 border border-white/50"
                        : "hover:scale-110"
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>

              {/* CAPTION INPUT */}
              <input
                type="text"
                value={captionText}
                onChange={(e) => setCaptionText(e.target.value)}
                placeholder="Add caption text overlay..."
                className="w-full glass-input px-4 py-2 rounded-full text-xs text-white placeholder-white/40 focus:border-pink-400"
              />

              {/* ACTION BUTTONS (SNAP / RESET / PUBLISH) */}
              <div className="flex items-center justify-between pt-1">
                {createMode === "camera" && !capturedImage ? (
                  <button
                    onClick={handleCapturePhoto}
                    disabled={!!cameraError}
                    className="w-full py-3 rounded-full bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 text-white font-bold text-sm shadow-xl flex items-center justify-center gap-2 hover:scale-105 transition-transform"
                  >
                    <Camera className="w-5 h-5" />
                    <span>Snap Story Photo</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-2 w-full">
                    {createMode === "camera" && capturedImage && (
                      <button
                        onClick={() => {
                          setCapturedImage(null);
                          startCamera();
                        }}
                        className="px-4 py-3 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 flex items-center gap-1.5"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>Retake</span>
                      </button>
                    )}

                    <button
                      onClick={handlePublishStory}
                      className="flex-1 py-3 rounded-full bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 text-white font-bold text-sm shadow-xl flex items-center justify-center gap-2 hover:scale-105 transition-transform"
                    >
                      <Send className="w-4 h-4" />
                      <span>Publish Story</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Hidden File Input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              className="hidden"
              onChange={handleFileUpload}
            />
          </div>
        </div>
      )}

      {/* FULLSCREEN STORY VIEWER MODAL */}
      {currentStory && (
        <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-3xl flex items-center justify-center p-2 sm:p-6 animate-in fade-in">
          {/* Close Button */}
          <button
            onClick={() => setActiveStoryIdx(null)}
            className="absolute top-6 right-6 p-2 rounded-full glass-card hover:bg-white/20 text-white z-50 cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Navigation Arrows */}
          <button
            onClick={handlePrev}
            disabled={activeStoryIdx === 0}
            className={`absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full glass-card text-white z-50 transition-opacity ${
              activeStoryIdx === 0 ? "opacity-30 cursor-not-allowed" : "hover:bg-white/20 cursor-pointer"
            }`}
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          <button
            onClick={handleNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full glass-card text-white z-50 hover:bg-white/20 cursor-pointer"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Story Container Card */}
          <div className="relative w-full max-w-sm h-[80vh] rounded-3xl overflow-hidden glass-panel border border-white/20 shadow-2xl flex flex-col justify-between">
            {/* Top Progress Bar & Header */}
            <div className="p-4 bg-gradient-to-b from-black/80 via-black/40 to-transparent z-20 space-y-3">
              {/* Progress Line */}
              <div className="w-full h-1 bg-white/30 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-pink-500 to-rose-400 transition-all duration-100 ease-linear"
                  style={{ width: `${progress}%` }}
                />
              </div>

              {/* Creator Info Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src={currentStory.userAvatar}
                    alt={currentStory.username}
                    className="w-9 h-9 rounded-full object-cover border border-white/30"
                  />
                  <div>
                    <p className="font-heading text-xs font-bold text-white">{currentStory.username}</p>
                    <p className="text-[10px] text-white/70">{currentStory.timestamp}</p>
                  </div>
                </div>

                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className="p-1.5 rounded-full bg-black/40 text-white/80 hover:text-white"
                >
                  {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Media Area */}
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-black">
              <img
                src={currentStory.mediaUrl}
                alt="Story content"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Bottom Interaction Area */}
            <div className="p-4 bg-gradient-to-t from-black/90 via-black/50 to-transparent z-20 flex items-center gap-2">
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder={`Reply to ${currentStory.username}...`}
                className="flex-1 glass-input px-4 py-2.5 rounded-full text-xs text-white placeholder-white/50 focus:border-pink-400"
              />
              <button className="p-2.5 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30 hover:scale-105 transition-transform">
                <Heart className="w-4 h-4 fill-rose-400" />
              </button>
              <button
                onClick={() => setReplyText("")}
                className="p-2.5 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-lg hover:scale-105 transition-transform"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState } from "react";
import { X, Sparkles, Send, Bot, Lightbulb, Hash, Wand2, Copy, Check } from "lucide-react";

interface AiAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ChatMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  hashtags?: string[];
}

export const AiAssistantModal: React.FC<AiAssistantModalProps> = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "ai_welcome",
      sender: "ai",
      text: "Hello! I am your Connectify AI Copilot ✨ Ask me for creative post captions, viral content ideas, growth strategies, or hashtag optimization!",
    },
  ]);
  const [inputQuery, setInputQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSend = async (customPrompt?: string) => {
    const textToSend = customPrompt || inputQuery;
    if (!textToSend.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      sender: "user",
      text: textToSend,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!customPrompt) setInputQuery("");
    setIsLoading(true);

    try {
      // Call Gemini backend endpoints
      const res = await fetch("/api/ai/caption", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: textToSend,
          tone: "creative & inspiring",
        }),
      });

      const data = await res.json();

      const aiMsg: ChatMessage = {
        id: `ai_${Date.now()}`,
        sender: "ai",
        text: data.caption || `Here is your Connectify AI recommendation for "${textToSend}": Spark creativity with high-contrast visuals, glassmorphism design, and engaging community prompts! ✨`,
        hashtags: data.suggestedHashtags || ["#Connectify", "#CreatorEconomy", "#Visuals", "#Aesthetic"],
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      console.error("AI Copilot error:", err);
      setMessages((prev) => [
        ...prev,
        {
          id: `ai_err_${Date.now()}`,
          sender: "ai",
          text: "Chasing moments that feel like art. ✨ Keep inspiring your audience on Connectify with authentic visual storytelling!",
          hashtags: ["#Connectify", "#Inspiration", "#Creator"],
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const quickPrompts = [
    "✨ 3 aesthetic post caption ideas",
    "🔥 Viral reel concepts for 2026",
    "💡 Creative profile bio for a designer",
    "📈 How to double engagement on Connectify",
  ];

  return (
    <div className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 animate-in fade-in">
      <div className="bg-[#0b0c10] border border-pink-500/40 rounded-3xl w-full max-w-2xl overflow-hidden shadow-[0_0_80px_rgba(236,72,153,0.3)] flex flex-col h-[620px] max-h-[90vh]">
        {/* MODAL HEADER */}
        <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-pink-950/40 via-purple-950/20 to-black">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-pink-500 to-purple-600 text-white shadow-lg shadow-pink-500/30">
              <Bot className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-heading font-bold text-base text-white">Connectify AI Copilot</h2>
                <span className="text-[9px] font-extrabold uppercase bg-pink-500/30 text-pink-300 px-2 py-0.5 rounded-full border border-pink-500/40">
                  Gemini 3.6 Flash
                </span>
              </div>
              <p className="text-[11px] text-white/50">Your intelligent social media creative assistant</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full glass-card hover:bg-white/10 text-white/70 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* MESSAGES BODY */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 no-scrollbar">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex items-start gap-3 ${m.sender === "user" ? "flex-row-reverse" : "flex-row"} animate-in fade-in slide-in-from-bottom-2 duration-300`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 shadow-md ${
                  m.sender === "user"
                    ? "bg-gradient-to-tr from-purple-500 to-indigo-600 text-white"
                    : "bg-gradient-to-tr from-pink-500 to-rose-600 text-white"
                }`}
              >
                {m.sender === "user" ? "You" : <Bot className="w-4 h-4" />}
              </div>

              <div className={`max-w-[80%] flex flex-col ${m.sender === "user" ? "items-end" : "items-start"}`}>
                <div
                  className={`p-4 rounded-2xl text-xs leading-relaxed ${
                    m.sender === "user"
                      ? "btn-insta text-white rounded-tr-none shadow-[0_8px_20px_rgba(236,72,153,0.3)]"
                      : "glass-card text-white/90 rounded-tl-none border border-white/10 shadow-lg bg-white/5"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.text}</p>

                  {m.hashtags && m.hashtags.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-white/10 flex flex-wrap gap-1.5">
                      {m.hashtags.map((h, idx) => (
                        <span key={idx} className="text-[10px] font-bold text-pink-300 bg-pink-500/20 px-2 py-0.5 rounded-md border border-pink-500/30">
                          {h}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Copy action for AI messages */}
                {m.sender === "ai" && (
                  <button
                    onClick={() => copyToClipboard(m.id, m.text)}
                    className="mt-1 flex items-center gap-1 text-[10px] text-white/40 hover:text-pink-300 transition-colors px-1"
                  >
                    {copiedId === m.id ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span className="text-emerald-400">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy Text</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-3 animate-pulse">
              <div className="w-8 h-8 rounded-full bg-pink-500/20 flex items-center justify-center text-pink-300">
                <Bot className="w-4 h-4 animate-spin" />
              </div>
              <div className="glass-card px-4 py-3 rounded-2xl text-xs text-pink-300 flex items-center gap-2 border border-pink-500/30">
                <Sparkles className="w-3.5 h-3.5 animate-spin" />
                <span>Connectify AI is thinking...</span>
              </div>
            </div>
          )}
        </div>

        {/* QUICK PROMPTS BAR */}
        <div className="px-4 py-2 border-t border-white/5 bg-[#08080c] flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="text-[10px] text-white/40 font-bold shrink-0 uppercase tracking-wider flex items-center gap-1">
            <Lightbulb className="w-3 h-3 text-amber-400" />
            Ideas:
          </span>
          {quickPrompts.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(prompt)}
              className="px-3 py-1.5 rounded-full glass-card hover:bg-pink-500/20 text-[10px] font-semibold text-white/80 hover:text-pink-200 border border-white/10 hover:border-pink-500/40 shrink-0 transition-all hover:scale-105"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* INPUT FOOTER */}
        <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="p-4 border-t border-white/10 bg-[#07070a] flex items-center gap-2">
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            placeholder="Ask AI for captions, ideas, hashtags, bios..."
            className="flex-1 glass-input px-4 py-3 rounded-2xl text-xs text-white placeholder-white/40 focus:border-pink-400 shadow-inner"
          />
          <button
            type="submit"
            disabled={!inputQuery.trim() || isLoading}
            className="p-3 rounded-2xl btn-insta text-white shadow-lg hover:scale-105 transition-transform disabled:opacity-50 cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};

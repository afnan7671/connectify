import React, { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import { Sparkles, Trophy } from "lucide-react";

const KONAMI_CODE = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
];

export const EasterEggs: React.FC = () => {
  const [keySequence, setKeySequence] = useState<string[]>([]);
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      setKeySequence((prev) => {
        const next = [...prev, e.key].slice(-KONAMI_CODE.length);
        if (JSON.stringify(next) === JSON.stringify(KONAMI_CODE)) {
          setUnlocked(true);
          confetti({
            particleCount: 200,
            spread: 100,
            origin: { y: 0.5 },
            colors: ["#ff4c83", "#f09433", "#e6683c", "#dc2743", "#bc1888"],
          });
        }
        return next;
      });
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  if (!unlocked) return null;

  return (
    <div className="fixed bottom-20 right-6 z-[120] glass-panel rounded-2xl p-4 border border-amber-400/50 bg-amber-500/10 shadow-2xl animate-bounce flex items-center gap-3">
      <Trophy className="w-8 h-8 text-amber-400" />
      <div>
        <p className="font-heading text-xs font-bold text-amber-300 flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Konami Secret Code Unlocked!
        </p>
        <p className="text-[10px] text-white/80">You've unlocked the Connectify Developer Easter Egg! 🎉</p>
      </div>
      <button
        onClick={() => setUnlocked(false)}
        className="ml-2 text-xs font-bold text-white/60 hover:text-white"
      >
        ✕
      </button>
    </div>
  );
};

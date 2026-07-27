import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { useTheme } from "../../context/ThemeContext";

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
}

export const CustomCursor: React.FC = () => {
  const { customCursor } = useTheme();
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [isHovered, setIsHovered] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    if (!customCursor) return;

    // Detect touch device
    if (window.matchMedia("(pointer: coarse)").matches) return;

    let particleId = 0;

    const handleMouseMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });

      // Add particle trail occasionally
      if (Math.random() > 0.6) {
        setParticles((prev) => [
          ...prev.slice(-15),
          { id: particleId++, x: e.clientX, y: e.clientY, size: Math.random() * 4 + 2 },
        ]);
      }

      // Check hover targets
      const target = e.target as HTMLElement;
      if (
        target.closest("button") ||
        target.closest("a") ||
        target.closest("input") ||
        target.closest("img") ||
        target.closest("[data-hover='true']")
      ) {
        setIsHovered(true);
      } else {
        setIsHovered(false);
      }
    };

    const handleMouseDown = (e: MouseEvent) => {
      setIsClicking(true);
      setRipples((prev) => [...prev.slice(-4), { id: Date.now(), x: e.clientX, y: e.clientY }]);
    };

    const handleMouseUp = () => {
      setIsClicking(false);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mouseup", handleMouseUp);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [customCursor]);

  if (!customCursor) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden hidden lg:block">
      {/* Outer Glow Ring */}
      <motion.div
        className="fixed rounded-full border border-pink-400/40 bg-pink-500/10 backdrop-blur-[1px]"
        animate={{
          x: pos.x - (isHovered ? 28 : 16),
          y: pos.y - (isHovered ? 28 : 16),
          width: isHovered ? 56 : 32,
          height: isHovered ? 56 : 32,
          scale: isClicking ? 0.8 : 1,
        }}
        transition={{ type: "spring", stiffness: 400, damping: 28 }}
      />

      {/* Inner Dot */}
      <motion.div
        className="fixed rounded-full bg-gradient-to-r from-pink-500 to-purple-500 shadow-[0_0_12px_rgba(255,76,131,0.8)]"
        animate={{
          x: pos.x - (isHovered ? 6 : 4),
          y: pos.y - (isHovered ? 6 : 4),
          width: isHovered ? 12 : 8,
          height: isHovered ? 12 : 8,
        }}
        transition={{ type: "spring", stiffness: 800, damping: 35 }}
      />

      {/* Click Ripples */}
      {ripples.map((r) => (
        <motion.div
          key={r.id}
          className="fixed rounded-full border border-pink-500/80 bg-pink-500/20"
          initial={{ x: r.x - 10, y: r.y - 10, width: 20, height: 20, opacity: 1 }}
          animate={{ x: r.x - 40, y: r.y - 40, width: 80, height: 80, opacity: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
      ))}

      {/* Particles Trail */}
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="fixed rounded-full bg-pink-400/60"
          initial={{ x: p.x, y: p.y, opacity: 0.8, scale: 1 }}
          animate={{ opacity: 0, scale: 0.2, y: p.y + 12 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          style={{ width: p.size, height: p.size }}
        />
      ))}
    </div>
  );
};

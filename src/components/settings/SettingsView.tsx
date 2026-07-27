import React from "react";
import { Sun, Moon, Sparkles, MousePointer, ShieldCheck, UserCheck, Key } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

export const SettingsView: React.FC = () => {
  const { user, switchRole } = useAuth();
  const { theme, setTheme, customCursor, setCustomCursor, auroraBg, setAuroraBg } = useTheme();

  return (
    <div className="w-full space-y-6 pb-12">
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-white/15 space-y-6">
        <div>
          <h1 className="font-heading font-extrabold text-xl text-white">App Preferences & Security</h1>
          <p className="text-xs text-white/60">Customize your Connectify experience and security parameters.</p>
        </div>

        {/* Theme Settings */}
        <div className="space-y-3 pt-4 border-t border-white/10">
          <h3 className="font-heading font-bold text-sm text-white">Theme & Atmosphere</h3>
          <div className="grid grid-cols-3 gap-3">
            {[
              { id: "dark", label: "Dark Mode", icon: Moon, desc: "Default Cyberpunk Dark" },
              { id: "aurora", label: "Aurora Luxe", icon: Sparkles, desc: "Animated Glow Atmosphere" },
              { id: "light", label: "Light Mode", icon: Sun, desc: "High Contrast Clean" },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = theme === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setTheme(item.id as any)}
                  className={`p-4 rounded-2xl glass-card border text-left transition-all cursor-pointer ${
                    isActive
                      ? "border-pink-500 bg-pink-500/10 shadow-lg"
                      : "border-white/10 hover:bg-white/5"
                  }`}
                >
                  <Icon className={`w-5 h-5 mb-2 ${isActive ? "text-pink-400" : "text-white/60"}`} />
                  <p className="font-heading text-xs font-bold text-white">{item.label}</p>
                  <p className="text-[10px] text-white/50">{item.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom Cursor Toggle */}
        <div className="flex items-center justify-between p-4 rounded-2xl glass-card border border-white/10">
          <div className="flex items-center gap-3">
            <MousePointer className="w-5 h-5 text-pink-400" />
            <div>
              <p className="font-heading text-xs font-bold text-white">Luxury Custom Cursor</p>
              <p className="text-[10px] text-white/50">Enable smooth particle trail & magnetic button interaction</p>
            </div>
          </div>
          <button
            onClick={() => setCustomCursor(!customCursor)}
            className={`w-12 h-6 rounded-full transition-colors relative p-1 cursor-pointer ${
              customCursor ? "bg-pink-500" : "bg-white/20"
            }`}
          >
            <div
              className={`w-4 h-4 rounded-full bg-white transition-transform ${
                customCursor ? "translate-x-6" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        {/* Quick Role Switcher for Testing */}
        <div className="p-4 rounded-2xl glass-card border border-amber-500/30 bg-amber-500/5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-amber-400" />
              <div>
                <p className="font-heading text-xs font-bold text-white">Tester Role Switcher</p>
                <p className="text-[10px] text-white/50">Switch current session role to test Admin or Moderator views</p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-amber-500/20 text-amber-300">
              Current: {user?.role}
            </span>
          </div>

          <div className="flex items-center gap-2 pt-1">
            {["user", "moderator", "admin"].map((r) => (
              <button
                key={r}
                onClick={() => switchRole(r as any)}
                className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  user?.role === r
                    ? "bg-amber-500 text-black shadow-md"
                    : "bg-white/10 text-white/70 hover:bg-white/20"
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

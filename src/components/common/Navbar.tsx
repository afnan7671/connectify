import React, { useState, useEffect } from "react";
import { Search, Bell, MessageSquare, Sun, Moon, Sparkles, User, ShieldAlert, LogOut, Clock, Trash2, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  openNotifications: () => void;
  openAiModal?: () => void;
  unreadNotificationsCount: number;
  unreadMessagesCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  setCurrentTab,
  openNotifications,
  openAiModal,
  unreadNotificationsCount,
  unreadMessagesCount,
}) => {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [aiSearchResults, setAiSearchResults] = useState<{ summary: string; topics: string[] } | null>(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [searchResults, setSearchResults] = useState<{
    users: Array<{ id: string; username: string; fullname: string; avatar: string; bio: string; verified: boolean }>;
    posts: Array<{ id: string; caption: string; username: string; userAvatar: string }>;
  } | null>(null);

  // Load search history from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem("connectify_search_history");
      if (saved) {
        setSearchHistory(JSON.parse(saved));
      } else {
        setSearchHistory(["kyoto glass", "marcus_3d", "cyberpunk visual", "tokyo photography"]);
      }
    } catch {
      setSearchHistory(["kyoto glass", "marcus_3d"]);
    }
  }, []);

  const saveSearchTerm = (term: string) => {
    if (!term.trim()) return;
    const clean = term.trim();
    const updated = [clean, ...searchHistory.filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(0, 7);
    setSearchHistory(updated);
    try {
      localStorage.setItem("connectify_search_history", JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const removeSearchHistoryItem = (e: React.MouseEvent, term: string) => {
    e.stopPropagation();
    const updated = searchHistory.filter((item) => item !== term);
    setSearchHistory(updated);
    try {
      localStorage.setItem("connectify_search_history", JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const clearSearchHistory = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSearchHistory([]);
    try {
      localStorage.removeItem("connectify_search_history");
    } catch {
      // ignore
    }
  };

  const handleSearchChange = async (val: string) => {
    setSearchQuery(val);
    if (!val.trim()) {
      setSearchResults(null);
      setAiSearchResults(null);
      return;
    }

    setIsSearching(true);
    try {
      const res = await fetch(`/api/users/search?q=${encodeURIComponent(val)}`);
      const data = await res.json();
      if (data.success) {
        setSearchResults({ users: data.users || [], posts: data.posts || [] });
      }
    } catch (err) {
      console.error("Search error:", err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    saveSearchTerm(searchQuery);

    setIsSearching(true);
    try {
      const res = await fetch("/api/ai/smart-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: searchQuery }),
      });
      const data = await res.json();
      setAiSearchResults(data);
    } catch {
      setAiSearchResults({
        summary: `Found top matches for "${searchQuery}" on Connectify.`,
        topics: ["Glassmorphism", "AI Art", "Photography"],
      });
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <header className="sticky top-0 z-[60] w-full h-16 bg-[#08080c]/90 backdrop-blur-xl border-b border-white/10 px-4 sm:px-8 flex items-center justify-between">
      {/* SEARCH BAR WITH AI GROUNDING & HISTORY */}
      <div className="relative flex-1 max-w-md">
        <form onSubmit={handleSearchSubmit} className="relative">
          <input
            type="text"
            value={searchQuery}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search database users (@username) or posts..."
            className="w-full glass-input pl-10 pr-10 py-2 rounded-full text-xs font-medium text-white placeholder-white/40 focus:border-pink-400 transition-all shadow-inner"
          />
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
          {isSearching && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 border-2 border-pink-400 border-t-transparent rounded-full animate-spin" />
          )}
        </form>

        {/* DATABASE SEARCH RESULTS & HISTORY POPOVER */}
        {isSearchFocused && (
          <div className="absolute top-14 left-0 w-full min-w-[300px] sm:min-w-[420px] bg-[#0c0d12]/95 backdrop-blur-2xl rounded-2xl p-4 border border-pink-500/40 shadow-[0_25px_60px_rgba(0,0,0,0.95)] z-[100] animate-in fade-in slide-in-from-top-2 space-y-4 max-h-[70vh] overflow-y-auto">
            {/* RECENT SEARCH HISTORY SECTION */}
            {searchHistory.length > 0 && !searchQuery && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-pink-400 uppercase tracking-widest">
                    <Clock className="w-3.5 h-3.5 text-pink-400" />
                    <span>Recent Search History</span>
                  </div>
                  <button
                    onClick={clearSearchHistory}
                    className="text-[10px] font-bold text-rose-400 hover:text-rose-300 flex items-center gap-1 hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Clear All</span>
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {searchHistory.map((term, idx) => (
                    <div
                      key={idx}
                      onClick={() => {
                        handleSearchChange(term);
                        saveSearchTerm(term);
                      }}
                      className="group flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-pink-500/20 border border-white/10 hover:border-pink-500/30 text-xs text-white/80 hover:text-white cursor-pointer transition-all hover:scale-105"
                    >
                      <Clock className="w-3 h-3 text-white/40 group-hover:text-pink-300" />
                      <span>{term}</span>
                      <button
                        onClick={(e) => removeSearchHistoryItem(e, term)}
                        className="p-0.5 text-white/30 hover:text-rose-400 rounded transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Database Matched Users */}
            {searchResults && searchResults.users.length > 0 && (
              <div>
                <p className="text-[10px] font-bold text-pink-400 uppercase tracking-widest mb-2">
                  Database Creators ({searchResults.users.length})
                </p>
                <div className="space-y-2">
                  {searchResults.users.map((u) => (
                    <div
                      key={u.id}
                      onClick={() => {
                        saveSearchTerm(u.username);
                        setCurrentTab("profile");
                        setSearchResults(null);
                        setSearchQuery("");
                      }}
                      className="p-2.5 rounded-xl bg-white/5 hover:bg-pink-500/20 border border-white/10 flex items-center gap-3 cursor-pointer hover:scale-[1.01] transition-transform"
                    >
                      <img src={u.avatar} alt={u.username} className="w-9 h-9 rounded-full object-cover border border-white/20 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-xs font-bold text-white truncate">{u.fullname}</p>
                          {u.verified && <span className="text-[10px] text-pink-400 font-bold">✓</span>}
                        </div>
                        <p className="text-[10px] text-white/50 truncate">@{u.username}</p>
                      </div>
                      <span className="text-[10px] px-2.5 py-1 rounded-full bg-pink-500/30 text-pink-200 font-bold border border-pink-400/40 hover:bg-pink-500/50 transition-colors shrink-0">
                        View
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Database Matched Posts */}
            {searchResults && searchResults.posts.length > 0 && (
              <div>
                <p className="text-[10px] font-bold text-purple-400 uppercase tracking-widest mb-2">
                  Database Posts ({searchResults.posts.length})
                </p>
                <div className="space-y-2">
                  {searchResults.posts.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => {
                        saveSearchTerm(p.caption.slice(0, 20));
                        setCurrentTab("feed");
                        setSearchResults(null);
                        setSearchQuery("");
                      }}
                      className="p-2 rounded-xl bg-white/5 hover:bg-purple-500/20 border border-white/10 flex items-center gap-2 cursor-pointer hover:scale-[1.01] transition-transform"
                    >
                      <img src={p.userAvatar} alt={p.username} className="w-7 h-7 rounded-full object-cover" />
                      <p className="text-xs text-white/80 line-clamp-1 flex-1">"{p.caption}"</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* AI Search Insights fallback if available */}
            {aiSearchResults && (
              <div className="pt-2 border-t border-white/10">
                <div className="flex items-center gap-2 text-xs font-bold text-pink-300 mb-1">
                  <Sparkles className="w-3.5 h-3.5 text-pink-400" />
                  <span>AI Summary</span>
                </div>
                <p className="text-[11px] text-white/70 leading-relaxed">{aiSearchResults.summary}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* RIGHT ACTIONS */}
      <div className="flex items-center gap-2.5">
        {/* AI Copilot Button */}
        {openAiModal && (
          <button
            onClick={openAiModal}
            className="p-2 sm:px-3.5 sm:py-2 rounded-full btn-insta text-white font-bold text-xs flex items-center gap-1.5 shadow-[0_0_20px_rgba(236,72,153,0.4)] hover:scale-105 transition-all cursor-pointer"
            title="✨ Open Connectify AI Copilot"
          >
            <Sparkles className="w-4 h-4 animate-spin text-pink-200" />
            <span className="hidden md:inline">AI Copilot</span>
          </button>
        )}
        {/* Theme Toggle */}
        <button
          onClick={() => {
            if (theme === "dark") setTheme("aurora");
            else if (theme === "aurora") setTheme("light");
            else setTheme("dark");
          }}
          className="p-2 rounded-full glass-card hover:bg-white/10 text-white/80 hover:text-white transition-colors relative border border-white/10"
          title={`Current Theme: ${theme.toUpperCase()}`}
        >
          {theme === "light" ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : theme === "aurora" ? (
            <Sparkles className="w-4 h-4 text-pink-400 animate-pulse" />
          ) : (
            <Moon className="w-4 h-4 text-purple-300" />
          )}
        </button>

        {/* Messages Shortcut */}
        <button
          onClick={() => setCurrentTab("messages")}
          className="p-2 rounded-full glass-card hover:bg-white/10 text-white/80 hover:text-white transition-colors relative border border-white/10"
        >
          <MessageSquare className="w-4 h-4" />
          {unreadMessagesCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-pink-500 text-white font-bold text-[10px] rounded-full flex items-center justify-center">
              {unreadMessagesCount}
            </span>
          )}
        </button>

        {/* Notifications Shortcut */}
        <button
          onClick={openNotifications}
          className="p-2 rounded-full glass-card hover:bg-white/10 text-white/80 hover:text-white transition-colors relative border border-white/10"
        >
          <Bell className="w-4 h-4" />
          {unreadNotificationsCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white font-bold text-[10px] rounded-full flex items-center justify-center animate-pulse">
              {unreadNotificationsCount}
            </span>
          )}
        </button>

        {/* User Profile Menu Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2 p-1 rounded-full glass-card border border-white/15 hover:border-pink-500/50 transition-all cursor-pointer"
          >
            <img
              src={user?.avatar}
              alt={user?.name}
              className="w-8 h-8 rounded-full object-cover"
            />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 top-14 w-56 bg-[#0c0d12]/95 backdrop-blur-2xl rounded-2xl p-3 border border-pink-500/30 shadow-[0_25px_60px_rgba(0,0,0,0.95)] z-[100] space-y-1 animate-in fade-in slide-in-from-top-2">
              <div className="px-3 py-2 border-b border-white/10 mb-1">
                <p className="font-heading text-xs font-bold text-white">{user?.name}</p>
                <p className="text-[10px] text-pink-400 font-medium">@{user?.username}</p>
              </div>

              <button
                onClick={() => {
                  setCurrentTab("profile");
                  setShowProfileMenu(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-white/80 hover:text-white hover:bg-white/10 transition-colors"
              >
                <User className="w-4 h-4 text-pink-400" />
                <span>View Profile</span>
              </button>

              {(user?.role === "admin" || user?.role === "moderator") && (
                <button
                  onClick={() => {
                    setCurrentTab("admin");
                    setShowProfileMenu(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-amber-300 hover:bg-amber-500/20 transition-colors"
                >
                  <ShieldAlert className="w-4 h-4 text-amber-400" />
                  <span>Admin Dashboard</span>
                </button>
              )}

              <button
                onClick={logout}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-rose-400 hover:bg-rose-500/10 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Log Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

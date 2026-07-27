import React from "react";
import {
  Home,
  Compass,
  TrendingUp,
  Film,
  MessageSquare,
  Bell,
  Bookmark,
  PlusSquare,
  User,
  Settings,
  ShieldAlert,
  LogOut,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  openCreateModal: () => void;
  unreadNotificationsCount: number;
  unreadMessagesCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  setCurrentTab,
  openCreateModal,
  unreadNotificationsCount,
  unreadMessagesCount,
}) => {
  const { user, logout, switchRole } = useAuth();

  const navItems = [
    { id: "home", label: "Home", icon: Home },
    { id: "explore", label: "Explore", icon: Compass },
    { id: "trending", label: "Trending", icon: TrendingUp },
    { id: "reels", label: "Reels", icon: Film },
    {
      id: "messages",
      label: "Messages",
      icon: MessageSquare,
      badge: unreadMessagesCount,
    },
    {
      id: "notifications",
      label: "Notifications",
      icon: Bell,
      badge: unreadNotificationsCount,
    },
    { id: "bookmarks", label: "Bookmarks", icon: Bookmark },
    { id: "profile", label: "Profile", icon: User },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <>
      {/* DESKTOP LEFT SIDEBAR */}
      <aside className="hidden lg:flex flex-col w-64 xl:w-72 h-screen sticky top-0 border-r border-white/10 bg-black/20 backdrop-blur-md z-30 p-6 justify-between">
        <div className="space-y-6">
          {/* Logo & Brand */}
          <div className="flex items-center justify-between px-2 pt-2">
            <div
              onClick={() => setCurrentTab("home")}
              className="flex items-center gap-3 cursor-pointer group"
            >
              <h1 className="text-2xl font-bold tracking-tighter bg-gradient-to-r from-white via-gray-200 to-gray-500 bg-clip-text text-transparent italic">
                CONNECTIFY
              </h1>
            </div>

            {/* Role Badge */}
            <span
              onClick={() => {
                const nextRole = user?.role === "admin" ? "user" : "admin";
                switchRole(nextRole);
              }}
              title="Click to toggle Admin mode"
              className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-white/10 text-white/80 border border-white/15 cursor-pointer hover:bg-white/20 transition-all"
            >
              {user?.role || "user"}
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-2 pt-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentTab(item.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl font-medium text-sm transition-all duration-200 group relative ${
                    isActive
                      ? "bg-white/10 text-white font-bold shadow-lg"
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <Icon
                      className={`w-5 h-5 transition-transform group-hover:scale-110 ${
                        isActive ? "text-white" : "text-gray-400"
                      }`}
                    />
                    <span>{item.label}</span>
                  </div>

                  {/* Badge */}
                  {item.badge && item.badge > 0 ? (
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-white/20 text-white rounded-full">
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}

            {/* Admin Dashboard Option if Admin or Moderator */}
            {(user?.role === "admin" || user?.role === "moderator") && (
              <button
                onClick={() => setCurrentTab("admin")}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl font-heading text-sm font-semibold transition-all duration-200 group ${
                  currentTab === "admin"
                    ? "bg-amber-500/20 text-amber-300 border-l-4 border-amber-400"
                    : "text-amber-400/80 hover:bg-amber-500/10 hover:text-amber-300"
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <ShieldAlert className="w-5 h-5 text-amber-400" />
                  <span>Admin Panel</span>
                </div>
                <span className="text-[9px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded">
                  Pro
                </span>
              </button>
            )}
          </nav>

          {/* Primary Action Button */}
          <button
            onClick={openCreateModal}
            className="w-full btn-insta py-3.5 rounded-xl font-heading text-sm font-bold text-white flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-[0_0_25px_rgba(255,76,131,0.4)] cursor-pointer"
          >
            <PlusSquare className="w-5 h-5" />
            <span>Create Post</span>
          </button>
        </div>

        {/* User Footer Profile Card */}
        <div className="pt-4 border-t border-white/10 space-y-3">
          <div
            onClick={() => setCurrentTab("profile")}
            className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 cursor-pointer transition-colors"
          >
            <div className="story-ring">
              <img
                src={user?.avatar}
                alt={user?.name}
                className="w-9 h-9 rounded-full object-cover border border-black/50"
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-heading text-xs font-bold text-white truncate">
                {user?.name}
              </p>
              <p className="text-[11px] text-white/50 truncate">
                @{user?.username}
              </p>
            </div>
          </div>

          <button
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold text-rose-400/80 hover:text-rose-300 hover:bg-rose-500/10 border border-rose-500/20 transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* MOBILE BOTTOM BAR */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-[#0c0d12]/95 backdrop-blur-2xl border-t border-white/10 z-40 flex items-center justify-around px-2 shadow-2xl">
        {[
          { id: "home", icon: Home },
          { id: "explore", icon: Compass },
          { id: "create", icon: PlusSquare, action: openCreateModal },
          { id: "reels", icon: Film },
          { id: "profile", icon: User },
        ].map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                if (item.action) {
                  item.action();
                } else {
                  setCurrentTab(item.id);
                }
              }}
              className={`p-2.5 rounded-xl transition-all ${
                item.id === "create"
                  ? "bg-gradient-to-tr from-pink-500 to-rose-500 text-white shadow-lg scale-110"
                  : isActive
                  ? "text-pink-400 bg-white/10"
                  : "text-white/60 hover:text-white"
              }`}
            >
              <Icon className="w-6 h-6" />
            </button>
          );
        })}
      </nav>
    </>
  );
};

import React, { useState } from "react";
import { ShieldAlert, Users, AlertTriangle, Activity, Check, Ban, CheckCircle, Search, Sparkles } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();
  const [usersList, setUsersList] = useState([
    { id: "u_101", name: "Alex Vance", username: "alex_vance", role: "admin", status: "active", reports: 0 },
    { id: "u_102", name: "Marcus Thorne", username: "marcus_3d", role: "moderator", status: "active", reports: 1 },
    { id: "u_103", name: "Spam Bot 9000", username: "spam_bot", role: "user", status: "flagged", reports: 14 },
    { id: "u_104", name: "Elena Travel", username: "elena_travels", role: "user", status: "active", reports: 0 },
  ]);

  const [moderationQueue, setModerationQueue] = useState([
    {
      id: "mod_1",
      user: "spam_bot",
      content: "CLICK HERE FOR FREE BITCOIN 1000% GUARANTEED!!!",
      toxicityScore: 0.94,
      flagReason: "Automated Spam & Phishing Risk",
      status: "pending",
    },
    {
      id: "mod_2",
      user: "troll_user",
      content: "This artwork is completely fake and terrible.",
      toxicityScore: 0.72,
      flagReason: "Harassment & Hate Speech",
      status: "pending",
    },
  ]);

  const toggleUserBan = (id: string) => {
    setUsersList((prev) =>
      prev.map((u) => {
        if (u.id === id) {
          const nextStatus = u.status === "banned" ? "active" : "banned";
          return { ...u, status: nextStatus };
        }
        return u;
      })
    );
  };

  const handleResolveMod = (id: string, action: "approve" | "delete") => {
    setModerationQueue((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="w-full space-y-6 pb-12">
      {/* HEADER BANNER */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-amber-500/30 bg-gradient-to-r from-amber-900/20 via-purple-900/20 to-pink-900/20 shadow-2xl flex items-center justify-between">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold uppercase tracking-wider">
            <ShieldAlert className="w-4 h-4 text-amber-400" /> Administrative Access
          </div>
          <h1 className="font-heading font-extrabold text-2xl text-white">Connectify Control Center</h1>
          <p className="text-xs text-white/70">Manage user permissions, monitor AI safety logs, and moderate network content.</p>
        </div>

        <div className="hidden sm:block text-right">
          <p className="text-[10px] uppercase font-bold text-white/50">Operator Logged In</p>
          <p className="font-heading text-sm font-bold text-amber-400">{user?.name}</p>
        </div>
      </div>

      {/* METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-5 rounded-2xl border border-white/10">
          <div className="flex items-center justify-between text-pink-400 mb-2">
            <Users className="w-5 h-5" />
            <span className="text-[10px] font-bold text-emerald-400">↑ +12.4%</span>
          </div>
          <p className="font-heading text-2xl font-bold text-white">1,420,890</p>
          <p className="text-xs text-white/50">Total Registered Users</p>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-white/10">
          <div className="flex items-center justify-between text-rose-400 mb-2">
            <AlertTriangle className="w-5 h-5" />
            <span className="text-[10px] font-bold text-rose-400">14 pending</span>
          </div>
          <p className="font-heading text-2xl font-bold text-white">1,840</p>
          <p className="text-xs text-white/50">AI Toxic Comments Blocked</p>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-white/10">
          <div className="flex items-center justify-between text-emerald-400 mb-2">
            <Activity className="w-5 h-5" />
            <span className="text-[10px] font-bold text-emerald-400">Healthy</span>
          </div>
          <p className="font-heading text-2xl font-bold text-white">99.99%</p>
          <p className="text-xs text-white/50">API & CDN Uptime</p>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-white/10">
          <div className="flex items-center justify-between text-purple-400 mb-2">
            <Sparkles className="w-5 h-5" />
            <span className="text-[10px] font-bold text-purple-300">Gemini 3.6</span>
          </div>
          <p className="font-heading text-2xl font-bold text-white">42,100</p>
          <p className="text-xs text-white/50">AI Captions Generated</p>
        </div>
      </div>

      {/* MODERATION QUEUE */}
      <div className="glass-panel rounded-3xl p-6 border border-white/15 space-y-4">
        <h2 className="font-heading font-bold text-base text-white flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-rose-400" /> AI Content Moderation Queue
        </h2>

        {moderationQueue.length === 0 ? (
          <div className="p-8 text-center text-xs text-white/50 bg-white/5 rounded-2xl">
            🎉 Moderation queue is empty! Connectify network is clean.
          </div>
        ) : (
          <div className="space-y-3">
            {moderationQueue.map((item) => (
              <div key={item.id} className="p-4 rounded-2xl glass-card border border-rose-500/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-white">@{item.user}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300">
                      Toxicity Score: {(item.toxicityScore * 100).toFixed(0)}%
                    </span>
                  </div>
                  <p className="text-xs text-white/80 bg-black/40 p-2.5 rounded-xl border border-white/10">"{item.content}"</p>
                  <p className="text-[10px] text-rose-400 font-semibold">{item.flagReason}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleResolveMod(item.id, "approve")}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" /> Approve
                  </button>
                  <button
                    onClick={() => handleResolveMod(item.id, "delete")}
                    className="px-3 py-1.5 rounded-xl bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Ban className="w-3.5 h-3.5" /> Delete & Ban
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* USER MANAGEMENT TABLE */}
      <div className="glass-panel rounded-3xl p-6 border border-white/15 space-y-4">
        <h2 className="font-heading font-bold text-base text-white flex items-center gap-2">
          <Users className="w-5 h-5 text-pink-400" /> Network Accounts & Roles
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-white/80">
            <thead className="bg-white/5 uppercase text-[10px] font-bold text-white/40 border-b border-white/10">
              <tr>
                <th className="p-3">User</th>
                <th className="p-3">Role</th>
                <th className="p-3">Status</th>
                <th className="p-3">Reports</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {usersList.map((u) => (
                <tr key={u.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-3 font-bold text-white">
                    {u.name} <span className="text-white/40 font-normal">(@{u.username})</span>
                  </td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-purple-500/20 text-purple-300">
                      {u.role}
                    </span>
                  </td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      u.status === "active" ? "bg-emerald-500/20 text-emerald-300" : "bg-rose-500/20 text-rose-300"
                    }`}>
                      {u.status}
                    </span>
                  </td>
                  <td className="p-3 font-bold">{u.reports}</td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => toggleUserBan(u.id)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                        u.status === "banned"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-rose-500/20 text-rose-300"
                      }`}
                    >
                      {u.status === "banned" ? "Unban" : "Ban User"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

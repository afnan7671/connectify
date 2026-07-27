import React, { useState, useEffect } from "react";
import { X, Heart, MessageCircle, UserPlus, AtSign, Check, UserCheck, ShieldAlert, Sparkles } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

interface FollowRequest {
  id: string;
  createdAt: string;
  requester: {
    id: string;
    username: string;
    fullname: string;
    avatar: string;
    verified?: boolean;
  };
}

interface NotificationItem {
  id: string;
  type: string;
  senderName: string;
  senderAvatar: string;
  text: string;
  createdAt: string;
  read: boolean;
}

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({ isOpen, onClose }) => {
  const { token } = useAuth();
  const [followRequests, setFollowRequests] = useState<FollowRequest[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [activeTab, setActiveTab] = useState<"requests" | "all">("requests");

  const fetchFollowRequests = async () => {
    try {
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch("/api/users/follow-requests", { headers });
      const data = await res.json();
      if (data.success) {
        setFollowRequests(data.requests || []);
      }
    } catch (err) {
      console.error("Error fetching follow requests:", err);
    }
  };

  const fetchNotifications = async () => {
    try {
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch("/api/notifications", { headers });
      const data = await res.json();
      if (data.success) {
        setNotifications(data.notifications || []);
      }
    } catch (err) {
      console.error("Error fetching notifications:", err);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchFollowRequests();
      fetchNotifications();
    }
  }, [isOpen, token]);

  const handleRespondRequest = async (requestId: string, action: "accept" | "decline") => {
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`/api/users/follow-requests/${requestId}/respond`, {
        method: "POST",
        headers,
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (data.success) {
        setFollowRequests((prev) => prev.filter((r) => r.id !== requestId));
        fetchNotifications();
      }
    } catch (err) {
      console.error("Error responding to follow request:", err);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex justify-end animate-in fade-in">
      <div className="w-full max-w-md h-full bg-[#0c0d12] border-l border-white/10 p-6 flex flex-col justify-between shadow-2xl relative">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div>
            <h3 className="font-heading font-bold text-base text-white flex items-center gap-2">
              Notifications
              {followRequests.length > 0 && (
                <span className="px-2 py-0.5 text-[10px] bg-pink-500 text-white rounded-full font-bold animate-pulse">
                  {followRequests.length} New
                </span>
              )}
            </h3>
            <p className="text-[11px] text-white/50">Follow requests and activity updates</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full glass-card hover:bg-white/10 text-white/80 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 pt-3">
          <button
            onClick={() => setActiveTab("requests")}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === "requests" ? "bg-pink-500 text-white shadow-md" : "bg-white/10 text-white/60 hover:text-white"
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            Requests ({followRequests.length})
          </button>
          <button
            onClick={() => setActiveTab("all")}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
              activeTab === "all" ? "bg-pink-500 text-white shadow-md" : "bg-white/10 text-white/60 hover:text-white"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            All Activity
          </button>
        </div>

        {/* Body List */}
        <div className="flex-1 overflow-y-auto no-scrollbar py-4 space-y-3">
          {activeTab === "requests" ? (
            followRequests.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-48 text-center text-white/40">
                <UserCheck className="w-10 h-10 mb-2 opacity-50 text-pink-400" />
                <p className="text-xs font-semibold">No pending follow requests</p>
                <p className="text-[10px] mt-1 text-white/30">Requests from private accounts will appear here.</p>
              </div>
            ) : (
              followRequests.map((req) => (
                <div
                  key={req.id}
                  className="p-3.5 rounded-2xl glass-panel border border-pink-500/30 bg-pink-500/5 space-y-3 shadow-lg"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={req.requester.avatar}
                      alt={req.requester.username}
                      className="w-10 h-10 rounded-full object-cover border border-white/20"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-white truncate">
                        {req.requester.fullname || req.requester.username}
                      </p>
                      <p className="text-[10px] text-pink-300 font-medium">@{req.requester.username}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => handleRespondRequest(req.id, "accept")}
                      className="flex-1 py-1.5 rounded-xl btn-insta text-white text-xs font-bold shadow-md hover:scale-[1.02] cursor-pointer"
                    >
                      Confirm
                    </button>
                    <button
                      onClick={() => handleRespondRequest(req.id, "decline")}
                      className="flex-1 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold cursor-pointer border border-white/10"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-center text-white/40">
              <Sparkles className="w-10 h-10 mb-2 opacity-50 text-pink-400" />
              <p className="text-xs font-semibold">No activity yet</p>
            </div>
          ) : (
            notifications.map((notif) => (
              <div
                key={notif.id}
                className="p-3 rounded-2xl glass-card border border-white/10 flex items-center gap-3 hover:bg-white/5 transition-all"
              >
                <img
                  src={notif.senderAvatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100"}
                  alt={notif.senderName}
                  className="w-9 h-9 rounded-full object-cover border border-white/20 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-white leading-snug">{notif.text}</p>
                  <p className="text-[10px] text-white/40 mt-0.5">
                    {new Date(notif.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-white/10 text-center">
          <p className="text-[11px] text-white/40">Connectify Social Graph & Live Notifications</p>
        </div>
      </div>
    </div>
  );
};

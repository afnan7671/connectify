import React, { useState, useEffect } from "react";
import confetti from "canvas-confetti";
import {
  Grid,
  Bookmark,
  CheckCircle2,
  Edit3,
  Sparkles,
  Heart,
  MessageCircle,
  Lock,
  UserCheck,
  UserPlus,
  UserX,
  ShieldAlert,
  Search,
  X,
  Settings,
  MoreHorizontal,
  ChevronDown,
  Globe,
  Camera,
  Ban,
  Flag,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

interface ProfileUser {
  id: string;
  name: string;
  username: string;
  email: string;
  avatar: string;
  coverPhoto?: string;
  bio?: string;
  website?: string;
  verified?: boolean;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  isPrivate?: boolean;
}

interface Relationship {
  isSelf: boolean;
  isFollowing: boolean;
  isFollower: boolean;
  isRequested: boolean;
  isBlocked: boolean;
  isPrivate: boolean;
  canMessage: boolean;
  requestId?: string;
}

interface PostItem {
  id: string;
  mediaUrls: string[];
  caption: string;
  likesCount: number;
  commentsCount: number;
}

interface FollowerUser {
  id: string;
  username: string;
  fullname: string;
  avatar: string;
  verified?: boolean;
  isFollowingBack?: boolean;
  isFollowing?: boolean;
}

interface ProfileViewProps {
  targetUsername?: string;
  onNavigateToChat?: (recipientId: string) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ targetUsername, onNavigateToChat }) => {
  const { user: currentUser, token } = useAuth();

  const activeUsername = targetUsername || currentUser?.username || "alex_vance";

  const [profile, setProfile] = useState<ProfileUser | null>(null);
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [relationship, setRelationship] = useState<Relationship | null>(null);
  const [activeTab, setActiveTab] = useState<"posts" | "saved" | "reels">("posts");
  const [loading, setLoading] = useState(true);

  // Modals
  const [isFollowListOpen, setIsFollowListOpen] = useState(false);
  const [followListType, setFollowListType] = useState<"followers" | "following">("followers");
  const [followListUsers, setFollowListUsers] = useState<FollowerUser[]>([]);
  const [followListSearch, setFollowListSearch] = useState("");

  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [editName, setEditName] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editAvatar, setEditAvatar] = useState("");
  const [editCover, setEditCover] = useState("");
  const [isPrivateAccount, setIsPrivateAccount] = useState(false);
  const [allowMessagesFrom, setAllowMessagesFrom] = useState<"everyone" | "followers" | "following" | "nobody">("everyone");

  const [showOptionsDropdown, setShowOptionsDropdown] = useState(false);

  // Load Profile & Relationship
  const fetchProfileData = async () => {
    try {
      setLoading(true);
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      // Get profile & user posts
      const res = await fetch(`/api/users/${activeUsername}`, { headers });
      const data = await res.json();
      if (data.success && data.user) {
        setProfile({
          id: data.user.id,
          name: data.user.fullname || data.user.username,
          username: data.user.username,
          email: data.user.email,
          avatar: data.user.avatar,
          coverPhoto: data.user.coverPhoto,
          bio: data.user.bio,
          website: data.user.website,
          verified: data.user.verified,
          followersCount: data.user.followersCount || 0,
          followingCount: data.user.followingCount || 0,
          postsCount: data.user.postsCount || (data.posts ? data.posts.length : 0),
        });
        setPosts(data.posts || []);

        // Get relationship
        const relRes = await fetch(`/api/users/${data.user.id}/relationship`, { headers });
        const relData = await relRes.json();
        if (relData.success) {
          setRelationship(relData.relationship);
        }
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfileData();
  }, [activeUsername, token]);

  // Load Privacy Settings for own profile
  useEffect(() => {
    if (relationship?.isSelf && token) {
      fetch("/api/users/me/privacy", {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((r) => r.json())
        .then((data) => {
          if (data.success && data.privacy) {
            setIsPrivateAccount(data.privacy.isPrivate);
            setAllowMessagesFrom(data.privacy.allowMessagesFrom || "everyone");
          }
        });
    }
  }, [relationship?.isSelf, token]);

  // Handle Follow / Unfollow
  const handleFollowAction = async () => {
    if (!profile) return;
    try {
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      if (relationship?.isFollowing || relationship?.isRequested) {
        // Unfollow or Cancel Request
        const res = await fetch(`/api/users/${profile.id}/unfollow`, { method: "DELETE", headers });
        const data = await res.json();
        if (data.success) {
          fetchProfileData();
        }
      } else {
        // Follow / Request
        const res = await fetch(`/api/users/${profile.id}/follow`, { method: "POST", headers });
        const data = await res.json();
        if (data.success) {
          fetchProfileData();
        }
      }
    } catch (err) {
      console.error("Error toggling follow:", err);
    }
  };

  // Open Followers/Following Modal
  const openFollowersList = async (type: "followers" | "following") => {
    if (!profile) return;
    setFollowListType(type);
    setIsFollowListOpen(true);
    try {
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`/api/users/${profile.id}/${type}`, { headers });
      const data = await res.json();
      if (data.success) {
        setFollowListUsers(data[type] || []);
      }
    } catch (err) {
      console.error(`Error loading ${type}:`, err);
    }
  };

  // Remove Follower
  const handleRemoveFollower = async (followerId: string) => {
    try {
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`/api/users/followers/${followerId}`, { method: "DELETE", headers });
      const data = await res.json();
      if (data.success) {
        setFollowListUsers((prev) => prev.filter((u) => u.id !== followerId));
        fetchProfileData();
      }
    } catch (err) {
      console.error("Error removing follower:", err);
    }
  };

  // Block User
  const handleBlockUser = async () => {
    if (!profile) return;
    if (!window.confirm(`Are you sure you want to block @${profile.username}?`)) return;
    try {
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      await fetch(`/api/users/${profile.id}/block`, { method: "POST", headers });
      setShowOptionsDropdown(false);
      fetchProfileData();
    } catch (err) {
      console.error("Error blocking user:", err);
    }
  };

  // Save Edit Profile
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      // Update Profile Info
      await fetch("/api/users/me/profile", {
        method: "PUT",
        headers,
        body: JSON.stringify({
          fullname: editName,
          bio: editBio,
          avatar: editAvatar,
          coverPhoto: editCover,
        }),
      });

      // Update Privacy
      await fetch("/api/users/me/privacy", {
        method: "PUT",
        headers,
        body: JSON.stringify({
          isPrivate: isPrivateAccount,
          allowMessagesFrom,
        }),
      });

      setIsEditProfileOpen(false);
      fetchProfileData();
    } catch (err) {
      console.error("Error saving profile:", err);
    }
  };

  const openEditModal = () => {
    if (profile) {
      setEditName(profile.name);
      setEditBio(profile.bio || "");
      setEditAvatar(profile.avatar);
      setEditCover(profile.coverPhoto || "");
      setIsEditProfileOpen(true);
    }
  };

  const triggerConfetti = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#ff4c83", "#e6683c", "#bc1888", "#38ef7d"],
    });
  };

  if (loading || !profile) {
    return (
      <div className="w-full h-64 flex items-center justify-center">
        <Sparkles className="w-8 h-8 text-pink-400 animate-spin" />
      </div>
    );
  }

  const isLocked = relationship?.isPrivate && !relationship?.isFollowing && !relationship?.isSelf;

  return (
    <div className="w-full space-y-6 pb-12">
      {/* PROFILE COVER & HEADER */}
      <div className="relative rounded-3xl overflow-hidden glass-panel border border-white/15 shadow-2xl">
        <div className="h-48 sm:h-64 relative bg-gradient-to-r from-purple-900 via-pink-900 to-rose-900">
          <img
            src={
              profile.coverPhoto ||
              "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80"
            }
            alt="Profile Cover"
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0c0d12] via-transparent to-transparent" />
        </div>

        {/* PROFILE CARD */}
        <div className="p-6 sm:p-8 relative -mt-20 flex flex-col sm:flex-row items-center sm:items-end justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-5 text-center sm:text-left">
            <div className="story-ring story-ring-active w-28 h-28 rounded-full shadow-2xl relative shrink-0">
              <img
                src={profile.avatar}
                alt={profile.name}
                className="w-full h-full rounded-full object-cover border-4 border-[#0c0d12]"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <h1 className="font-heading font-bold text-2xl text-white">{profile.name}</h1>
                {profile.verified && <CheckCircle2 className="w-5 h-5 text-pink-400 fill-pink-500/20" />}
                {profile.isPrivate && <Lock className="w-4 h-4 text-pink-300" title="Private Account" />}
              </div>
              <p className="text-xs font-semibold text-pink-400">@{profile.username}</p>
              <p className="text-xs text-white/80 max-w-md pt-1 leading-relaxed">{profile.bio}</p>
            </div>
          </div>

          {/* DYNAMIC ACTION BUTTONS */}
          <div className="flex items-center gap-3">
            {relationship?.isSelf ? (
              <>
                <button
                  onClick={openEditModal}
                  className="px-5 py-2.5 rounded-xl glass-card hover:bg-white/10 text-xs font-semibold text-white border border-white/15 transition-all cursor-pointer flex items-center gap-2"
                >
                  <Edit3 className="w-4 h-4" /> Edit Profile
                </button>
                <button
                  onClick={triggerConfetti}
                  className="px-4 py-2.5 rounded-xl btn-insta text-xs font-semibold text-white shadow-lg hover:scale-105 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                {/* Follow Button State */}
                {relationship?.isRequested ? (
                  <button
                    onClick={handleFollowAction}
                    className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-pink-300 border border-pink-500/30 transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    Requested
                  </button>
                ) : relationship?.isFollowing ? (
                  <button
                    onClick={handleFollowAction}
                    className="px-5 py-2.5 rounded-xl glass-card hover:bg-rose-500/20 text-xs font-bold text-white border border-white/20 transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <UserCheck className="w-4 h-4 text-emerald-400" /> Following
                  </button>
                ) : relationship?.isFollower ? (
                  <button
                    onClick={handleFollowAction}
                    className="px-5 py-2.5 rounded-xl btn-insta text-xs font-bold text-white shadow-lg hover:scale-105 transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <UserPlus className="w-4 h-4" /> Follow Back
                  </button>
                ) : (
                  <button
                    onClick={handleFollowAction}
                    className="px-5 py-2.5 rounded-xl btn-insta text-xs font-bold text-white shadow-lg hover:scale-105 transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <UserPlus className="w-4 h-4" /> Follow
                  </button>
                )}

                {/* Message Button if allowed */}
                {relationship?.canMessage && onNavigateToChat && (
                  <button
                    onClick={() => onNavigateToChat(profile.id)}
                    className="px-4 py-2.5 rounded-xl glass-card hover:bg-white/10 text-xs font-semibold text-white border border-white/15 transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-4 h-4" /> Message
                  </button>
                )}

                {/* More Options Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setShowOptionsDropdown(!showOptionsDropdown)}
                    className="p-2.5 rounded-xl glass-card hover:bg-white/10 text-white cursor-pointer"
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </button>

                  {showOptionsDropdown && (
                    <div className="absolute right-0 mt-2 w-48 bg-[#12131d] border border-white/15 rounded-2xl shadow-2xl py-2 z-50 text-xs">
                      <button
                        onClick={handleBlockUser}
                        className="w-full px-4 py-2 text-left hover:bg-rose-500/20 text-rose-300 flex items-center gap-2 cursor-pointer"
                      >
                        <Ban className="w-3.5 h-3.5" /> Block @{profile.username}
                      </button>
                      <button
                        onClick={() => {
                          setShowOptionsDropdown(false);
                          alert(`Report submitted for @${profile.username}`);
                        }}
                        className="w-full px-4 py-2 text-left hover:bg-white/10 text-white/80 flex items-center gap-2 cursor-pointer"
                      >
                        <Flag className="w-3.5 h-3.5" /> Report User
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        {/* STATS COUNTERS */}
        <div className="px-6 sm:px-8 pb-6 pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-8">
            <div className="text-center sm:text-left">
              <p className="font-heading font-extrabold text-lg text-white">{profile.postsCount.toLocaleString()}</p>
              <p className="text-[10px] text-white/50 uppercase tracking-wider font-semibold">Posts</p>
            </div>
            <div
              onClick={() => openFollowersList("followers")}
              className="text-center sm:text-left cursor-pointer hover:opacity-80 transition-opacity"
            >
              <p className="font-heading font-extrabold text-lg text-white">{profile.followersCount.toLocaleString()}</p>
              <p className="text-[10px] text-pink-300 uppercase tracking-wider font-semibold">Followers</p>
            </div>
            <div
              onClick={() => openFollowersList("following")}
              className="text-center sm:text-left cursor-pointer hover:opacity-80 transition-opacity"
            >
              <p className="font-heading font-extrabold text-lg text-white">{profile.followingCount.toLocaleString()}</p>
              <p className="text-[10px] text-pink-300 uppercase tracking-wider font-semibold">Following</p>
            </div>
          </div>
        </div>
      </div>

      {/* PRIVACY LOCK NOTICE FOR PRIVATE ACCOUNTS */}
      {isLocked ? (
        <div className="glass-panel p-12 rounded-3xl text-center border border-pink-500/30 bg-pink-950/10 space-y-3">
          <Lock className="w-12 h-12 text-pink-400 mx-auto animate-bounce" />
          <h3 className="font-heading font-bold text-white text-base">This Account is Private</h3>
          <p className="text-xs text-white/60 max-w-sm mx-auto">
            Follow @{profile.username} to see their photos and videos.
          </p>
        </div>
      ) : (
        <>
          {/* CONTENT TABS */}
          <div className="flex items-center justify-center border-b border-white/10 gap-8">
            <button
              onClick={() => setActiveTab("posts")}
              className={`py-3 flex items-center gap-2 text-xs font-bold transition-all border-b-2 cursor-pointer ${
                activeTab === "posts"
                  ? "border-pink-500 text-white"
                  : "border-transparent text-white/50 hover:text-white"
              }`}
            >
              <Grid className="w-4 h-4" /> POSTS
            </button>
            {relationship?.isSelf && (
              <button
                onClick={() => setActiveTab("saved")}
                className={`py-3 flex items-center gap-2 text-xs font-bold transition-all border-b-2 cursor-pointer ${
                  activeTab === "saved"
                    ? "border-pink-500 text-white"
                    : "border-transparent text-white/50 hover:text-white"
                }`}
              >
                <Bookmark className="w-4 h-4" /> SAVED
              </button>
            )}
          </div>

          {/* POSTS GRID */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
            {posts.length === 0 ? (
              <div className="col-span-full py-12 text-center text-white/40 text-xs">No posts uploaded yet.</div>
            ) : (
              posts.map((post) => (
                <div
                  key={post.id}
                  className="group relative aspect-square rounded-2xl overflow-hidden glass-card border border-white/10 cursor-pointer shadow-lg"
                >
                  <img
                    src={post.mediaUrls[0] || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=500"}
                    alt={post.caption}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-6 text-white font-bold text-sm backdrop-blur-xs">
                    <span className="flex items-center gap-1.5">
                      <Heart className="w-5 h-5 fill-white text-white" /> {post.likesCount}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MessageCircle className="w-5 h-5 fill-white text-white" /> {post.commentsCount}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}

      {/* FOLLOWERS / FOLLOWING LIST MODAL */}
      {isFollowListOpen && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-md bg-[#0c0d12] border border-white/15 rounded-3xl p-6 space-y-4 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-heading font-bold text-white text-sm capitalize">{followListType}</h3>
              <button
                onClick={() => setIsFollowListOpen(false)}
                className="p-1.5 rounded-full glass-card hover:bg-white/10 text-white/80"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative">
              <input
                type="text"
                value={followListSearch}
                onChange={(e) => setFollowListSearch(e.target.value)}
                placeholder="Search accounts..."
                className="w-full glass-input pl-9 pr-3 py-2 rounded-xl text-xs text-white placeholder-white/40"
              />
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
            </div>

            <div className="max-h-80 overflow-y-auto no-scrollbar space-y-3">
              {followListUsers
                .filter(
                  (u) =>
                    u.username.toLowerCase().includes(followListSearch.toLowerCase()) ||
                    u.fullname?.toLowerCase().includes(followListSearch.toLowerCase())
                )
                .map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-3 p-2 rounded-2xl hover:bg-white/5">
                    <div className="flex items-center gap-3">
                      <img
                        src={item.avatar}
                        alt={item.username}
                        className="w-10 h-10 rounded-full object-cover border border-white/20"
                      />
                      <div>
                        <p className="text-xs font-bold text-white">{item.fullname || item.username}</p>
                        <p className="text-[10px] text-pink-300">@{item.username}</p>
                      </div>
                    </div>

                    {relationship?.isSelf && followListType === "followers" && (
                      <button
                        onClick={() => handleRemoveFollower(item.id)}
                        className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 text-[11px] font-bold cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* EDIT PROFILE & PRIVACY MODAL */}
      {isEditProfileOpen && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in">
          <form
            onSubmit={handleSaveProfile}
            className="w-full max-w-lg bg-[#0c0d12] border border-white/15 rounded-3xl p-6 space-y-5 shadow-2xl max-h-[85vh] overflow-y-auto no-scrollbar"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="font-heading font-bold text-white text-sm">Edit Profile & Privacy Settings</h3>
              <button
                type="button"
                onClick={() => setIsEditProfileOpen(false)}
                className="p-1.5 rounded-full glass-card hover:bg-white/10 text-white/80"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block text-white/70 font-medium mb-1">Full Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full glass-input px-3.5 py-2 rounded-xl text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-white/70 font-medium mb-1">Bio</label>
                <textarea
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  rows={3}
                  className="w-full glass-input px-3.5 py-2 rounded-xl text-white"
                />
              </div>

              <div>
                <label className="block text-white/70 font-medium mb-1">Avatar Image URL</label>
                <input
                  type="text"
                  value={editAvatar}
                  onChange={(e) => setEditAvatar(e.target.value)}
                  className="w-full glass-input px-3.5 py-2 rounded-xl text-white"
                />
              </div>

              <div>
                <label className="block text-white/70 font-medium mb-1">Cover Photo URL</label>
                <input
                  type="text"
                  value={editCover}
                  onChange={(e) => setEditCover(e.target.value)}
                  className="w-full glass-input px-3.5 py-2 rounded-xl text-white"
                />
              </div>

              {/* PRIVACY TOGGLES */}
              <div className="pt-3 border-t border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-bold text-white">Private Account</p>
                    <p className="text-[10px] text-white/50">Only approved followers can view your posts and media.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={isPrivateAccount}
                    onChange={(e) => setIsPrivateAccount(e.target.checked)}
                    className="w-5 h-5 accent-pink-500 rounded cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-white/70 font-medium mb-1">Allow Messages From</label>
                  <select
                    value={allowMessagesFrom}
                    onChange={(e) => setAllowMessagesFrom(e.target.value as any)}
                    className="w-full glass-input px-3 py-2 rounded-xl text-white bg-[#12131d]"
                  >
                    <option value="everyone">Everyone</option>
                    <option value="followers">Followers Only</option>
                    <option value="following">Following Only</option>
                    <option value="nobody">Nobody</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setIsEditProfileOpen(false)}
                className="px-4 py-2 rounded-xl glass-card text-white/80 hover:text-white text-xs font-semibold"
              >
                Cancel
              </button>
              <button type="submit" className="px-5 py-2 rounded-xl btn-insta text-white text-xs font-bold shadow-lg">
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

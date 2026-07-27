export type UserRole = "user" | "moderator" | "admin";

export interface User {
  id: string;
  name: string;
  username: string;
  email: string;
  avatar: string;
  role: UserRole;
  bio: string;
  website?: string;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  verified?: boolean;
  badges?: string[];
  coverPhoto?: string;
  completionScore?: number;
}

export interface Story {
  id: string;
  userId: string;
  username: string;
  userAvatar: string;
  mediaUrl: string;
  type: "image" | "video";
  timestamp: string;
  hasUnseen: boolean;
}

export interface Comment {
  id: string;
  userId: string;
  username: string;
  userAvatar: string;
  text: string;
  timestamp: string;
  likesCount: number;
  isLiked?: boolean;
  replies?: Comment[];
  isPinned?: boolean;
}

export interface Post {
  id: string;
  userId: string;
  username: string;
  userAvatar: string;
  userVerified?: boolean;
  location?: string;
  caption: string;
  hashtags: string[];
  mediaUrls: string[];
  mediaType: "image" | "video" | "carousel";
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  isLiked?: boolean;
  isSaved?: boolean;
  timestamp: string;
  comments: Comment[];
  filterApplied?: string;
  isPinned?: boolean;
  aiSafetyScore?: number;
}

export interface Reel {
  id: string;
  userId: string;
  username: string;
  userAvatar: string;
  videoUrl: string;
  caption: string;
  musicTrack: string;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  isLiked?: boolean;
  isFollowing?: boolean;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  timestamp: string;
  mediaUrl?: string;
  type?: "text" | "image" | "voice";
  status?: "sent" | "delivered" | "read";
}

export interface Conversation {
  id: string;
  participant: {
    id: string;
    name: string;
    username: string;
    avatar: string;
    online: boolean;
  };
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  isPinned?: boolean;
  messages: ChatMessage[];
}

export interface NotificationItem {
  id: string;
  type: "like" | "comment" | "mention" | "follow" | "story" | "message";
  senderName: string;
  senderAvatar: string;
  targetPreview?: string;
  timeAgo: string;
  read: boolean;
}

export interface TrendingTopic {
  id: string;
  category: string;
  hashtag: string;
  postsCount: string;
}

import { Request, Response } from "express";
import { AuthenticatedRequest } from "../middleware/authMiddleware.js";
import { usersDb } from "./authController.js";

export interface CommentRecord {
  id: string;
  userId: string;
  username: string;
  userAvatar: string;
  text: string;
  timestamp: string;
  likesCount: number;
  isLiked?: boolean;
}

export interface PostRecord {
  id: string;
  userId: string;
  username: string;
  userAvatar: string;
  userVerified: boolean;
  location?: string;
  caption: string;
  hashtags: string[];
  mediaUrls: string[];
  mediaType: "image" | "video" | "carousel";
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  isLiked: boolean;
  isSaved: boolean;
  timestamp: string;
  isPinned?: boolean;
  likedByUsers: string[]; // user IDs
  savedByUsers: string[]; // user IDs
  comments: CommentRecord[];
  createdAt: string;
}

export const postsDb: PostRecord[] = [
  {
    id: "p_1",
    userId: "u_1",
    username: "alex_vance",
    userAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
    userVerified: true,
    location: "Kyoto, Japan",
    caption: "The evening light in Gion is absolutely magical. The way lanterns reflect on wet stone paths creates a perfect cyberpunk meets tradition vibe. ✨🏮",
    hashtags: ["#Kyoto", "#JapanTravel", "#CinematicPhotography", "#Glassmorphism"],
    mediaUrls: [
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=1000&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=1000&auto=format&fit=crop&q=80",
    ],
    mediaType: "carousel",
    likesCount: 24520,
    commentsCount: 1204,
    sharesCount: 340,
    isLiked: false,
    isSaved: false,
    timestamp: "2 hours ago",
    isPinned: true,
    likedByUsers: [],
    savedByUsers: [],
    comments: [
      {
        id: "c_101",
        userId: "u_2",
        username: "marcus_3d",
        userAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop&q=80",
        text: "The color grading here is phenomenal! What camera did you use?",
        timestamp: "1 hour ago",
        likesCount: 42,
      },
    ],
    createdAt: new Date().toISOString(),
  },
  {
    id: "p_2",
    userId: "u_2",
    username: "marcus_3d",
    userAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80",
    userVerified: true,
    location: "San Francisco, CA",
    caption: "Just finished rendering this 3D procedural glass shader in Blender! Raytracing reflections pushed my GPU to the limit. 🚀💎",
    hashtags: ["#3DArt", "#Blender3D", "#Glassmorphism", "#DigitalArt"],
    mediaUrls: ["https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1000&auto=format&fit=crop&q=80"],
    mediaType: "image",
    likesCount: 8910,
    commentsCount: 342,
    sharesCount: 120,
    isLiked: false,
    isSaved: false,
    timestamp: "4 hours ago",
    likedByUsers: [],
    savedByUsers: [],
    comments: [],
    createdAt: new Date().toISOString(),
  },
  {
    id: "p_3",
    userId: "u_3",
    username: "sarah_creates",
    userAvatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400&auto=format&fit=crop&q=80",
    userVerified: true,
    location: "Paris, France",
    caption: "Morning coffee in Montmartre. Paris in autumn feels like walking through a classic oil painting. ☕🍂",
    hashtags: ["#Paris", "#AutumnVibes", "#Lifestyle", "#Travel"],
    mediaUrls: ["https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1000&auto=format&fit=crop&q=80"],
    mediaType: "image",
    likesCount: 15400,
    commentsCount: 520,
    sharesCount: 210,
    isLiked: false,
    isSaved: false,
    timestamp: "6 hours ago",
    likedByUsers: [],
    savedByUsers: [],
    comments: [],
    createdAt: new Date().toISOString(),
  },
];

/**
 * GET ALL POSTS
 */
export const getPosts = (req: AuthenticatedRequest, res: Response) => {
  try {
    const currentUserId = req.user?.id || "u_guest";

    const formattedPosts = postsDb.map((p) => ({
      ...p,
      isLiked: p.likedByUsers.includes(currentUserId) || p.isLiked,
      isSaved: p.savedByUsers.includes(currentUserId) || p.isSaved,
    }));

    return res.status(200).json({
      success: true,
      posts: formattedPosts,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * CREATE NEW POST
 */
export const createPost = (req: AuthenticatedRequest, res: Response) => {
  try {
    const { caption, location, mediaUrls, mediaType, hashtags } = req.body;
    const userId = req.user?.id || "u_1";

    const author = usersDb.find((u) => u.id === userId) || usersDb[0];

    const newPost: PostRecord = {
      id: `p_${Date.now()}`,
      userId: author.id,
      username: author.username,
      userAvatar: author.avatar,
      userVerified: author.verified,
      location: location || "Global Network",
      caption: caption || "",
      hashtags: hashtags || ["#Connectify", "#Trending"],
      mediaUrls: mediaUrls && mediaUrls.length > 0 ? mediaUrls : ["https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1000&auto=format&fit=crop&q=80"],
      mediaType: mediaType || (mediaUrls?.length > 1 ? "carousel" : "image"),
      likesCount: 0,
      commentsCount: 0,
      sharesCount: 0,
      isLiked: false,
      isSaved: false,
      timestamp: "Just now",
      likedByUsers: [],
      savedByUsers: [],
      comments: [],
      createdAt: new Date().toISOString(),
    };

    postsDb.unshift(newPost);
    author.postsCount = (author.postsCount || 0) + 1;

    return res.status(201).json({
      success: true,
      message: "Post created successfully!",
      post: newPost,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * LIKE / UNLIKE POST
 */
export const toggleLikePost = (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id || "u_1";

    const post = postsDb.find((p) => p.id === id);
    if (!post) {
      return res.status(404).json({ success: false, message: "Post not found" });
    }

    const likedIndex = post.likedByUsers.indexOf(userId);
    if (likedIndex >= 0) {
      post.likedByUsers.splice(likedIndex, 1);
      post.likesCount = Math.max(0, post.likesCount - 1);
      post.isLiked = false;
    } else {
      post.likedByUsers.push(userId);
      post.likesCount += 1;
      post.isLiked = true;
    }

    return res.status(200).json({
      success: true,
      likesCount: post.likesCount,
      isLiked: post.isLiked,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * ADD COMMENT
 */
export const addComment = (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { text } = req.body;
    const userId = req.user?.id || "u_1";

    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, message: "Comment text cannot be empty." });
    }

    const post = postsDb.find((p) => p.id === id);
    if (!post) {
      return res.status(404).json({ success: false, message: "Post not found" });
    }

    const author = usersDb.find((u) => u.id === userId) || usersDb[0];

    const newComment: CommentRecord = {
      id: `c_${Date.now()}`,
      userId: author.id,
      username: author.username,
      userAvatar: author.avatar,
      text: text.trim(),
      timestamp: "Just now",
      likesCount: 0,
    };

    post.comments.push(newComment);
    post.commentsCount += 1;

    return res.status(201).json({
      success: true,
      comment: newComment,
      commentsCount: post.commentsCount,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

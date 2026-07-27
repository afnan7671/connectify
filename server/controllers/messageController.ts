import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/authMiddleware.js";
import { usersDb } from "./authController.js";
import { followersDb, blockedUsersDb, userPrivacyDb, getOrCreatePrivacy } from "./followController.js";

export interface ReactionItem {
  emoji: string;
  userId: string;
}

export interface ReplyToItem {
  id: string;
  text: string;
  senderName: string;
}

export interface MessageRecord {
  id: string;
  senderId: string;
  receiverId: string;
  text: string;
  timestamp: string;
  isRead: boolean;
  status: "sent" | "delivered" | "seen";
  createdAt: string;
  reactions?: ReactionItem[];
  mediaUrl?: string;
  mediaType?: "image" | "video" | "voice" | "document";
  replyTo?: ReplyToItem;
  deletedForUserIds?: string[];
}

export interface ConversationSettingsRecord {
  userId: string;
  targetId: string;
  isPinned?: boolean;
  isMuted?: boolean;
  isArchived?: boolean;
}

// In-memory conversation settings per user
export const conversationSettingsDb: ConversationSettingsRecord[] = [];

// In-memory typing indicator storage
export const typingDb: Record<string, { recipientId: string; isTyping: boolean; timestamp: number }> = {};

export const setTypingStatus = (req: AuthenticatedRequest, res: Response) => {
  try {
    const currentUserId = req.user?.id || "u_1";
    const { recipientId, isTyping } = req.body;

    if (!recipientId) {
      return res.status(400).json({ success: false, message: "recipientId is required." });
    }

    const recipient = usersDb.find((u) => u.id === recipientId || u.username === recipientId);
    const targetId = recipient ? recipient.id : recipientId;

    typingDb[currentUserId] = {
      recipientId: targetId,
      isTyping: !!isTyping,
      timestamp: Date.now(),
    };

    return res.status(200).json({ success: true, isTyping: !!isTyping });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const messagesDb: MessageRecord[] = [
  {
    id: "m_1",
    senderId: "u_2", // marcus_3d
    receiverId: "u_1", // alex_vance
    text: "Hey Alex! Loved your latest photo showcase. The glass refractions look incredible! 🏮",
    timestamp: "10:42 AM",
    isRead: true,
    status: "seen",
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    reactions: [{ emoji: "❤️", userId: "u_1" }],
  },
  {
    id: "m_2",
    senderId: "u_1", // alex_vance
    receiverId: "u_2", // marcus_3d
    text: "Thanks Marcus! Appreciate it. How is the 3D procedural glass shader coming along?",
    timestamp: "10:45 AM",
    isRead: true,
    status: "seen",
    createdAt: new Date(Date.now() - 3300000).toISOString(),
  },
  {
    id: "m_3",
    senderId: "u_2", // marcus_3d
    receiverId: "u_1", // alex_vance
    text: "It just finished rendering! Pushed my GPU hard but turned out super crisp.",
    timestamp: "10:48 AM",
    isRead: true,
    status: "seen",
    createdAt: new Date(Date.now() - 3000000).toISOString(),
  },
  {
    id: "m_4",
    senderId: "u_3", // sarah_creates
    receiverId: "u_1", // alex_vance
    text: "Hi Alex! Are we still collaborating on the autumn Paris design showcase next week?",
    timestamp: "Yesterday",
    isRead: true,
    status: "seen",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

/**
 * CHECK IF SENDER IS PERMITTED TO MESSAGE RECIPIENT
 */
const checkMessagePermission = (senderId: string, recipientId: string): { allowed: boolean; reason?: string } => {
  if (senderId === recipientId) return { allowed: true };

  // Block check
  const isBlocked = blockedUsersDb.some(
    (b) => (b.blockerId === senderId && b.blockedId === recipientId) || (b.blockerId === recipientId && b.blockedId === senderId)
  );
  if (isBlocked) {
    return { allowed: false, reason: "You cannot message this user." };
  }

  const recipientPrivacy = getOrCreatePrivacy(recipientId);

  const senderFollowsRecipient = followersDb.some((f) => f.followerId === senderId && f.followingId === recipientId);
  const recipientFollowsSender = followersDb.some((f) => f.followerId === recipientId && f.followingId === senderId);

  if (recipientPrivacy.allowMessagesFrom === "nobody") {
    return { allowed: false, reason: "This user does not accept direct messages." };
  }

  if (recipientPrivacy.allowMessagesFrom === "followers" && !recipientFollowsSender) {
    return { allowed: false, reason: "You can only message this account if they follow you." };
  }

  if (recipientPrivacy.allowMessagesFrom === "following" && !senderFollowsRecipient) {
    return { allowed: false, reason: "You must follow this account to send messages." };
  }

  if (recipientPrivacy.isPrivate && !senderFollowsRecipient && !recipientFollowsSender) {
    return { allowed: false, reason: "This is a private account. You must be connected to send messages." };
  }

  return { allowed: true };
};

/**
 * GET ALL CONVERSATION THREADS FOR LOGGED IN USER
 */
export const getConversations = (req: AuthenticatedRequest, res: Response) => {
  try {
    const currentUserId = req.user?.id || "u_1";

    const otherUsers = usersDb.filter((u) => u.id !== currentUserId);

    const conversations = otherUsers
      .map((otherUser) => {
        // Filter messages not deleted for current user
        const threadMessages = messagesDb.filter(
          (m) =>
            ((m.senderId === currentUserId && m.receiverId === otherUser.id) ||
              (m.senderId === otherUser.id && m.receiverId === currentUserId)) &&
            !(m.deletedForUserIds || []).includes(currentUserId)
        );

        // Sort ascending
        threadMessages.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

        const lastMessage = threadMessages[threadMessages.length - 1];
        const lastTimestamp = lastMessage ? new Date(lastMessage.createdAt).getTime() : 0;

        // Get custom settings (pinned, muted, archived)
        const setting = conversationSettingsDb.find((s) => s.userId === currentUserId && s.targetId === otherUser.id);

        const perm = checkMessagePermission(currentUserId, otherUser.id);

        return {
          id: `conv_${otherUser.id}`,
          participant: {
            id: otherUser.id,
            name: otherUser.fullname || otherUser.username,
            username: otherUser.username,
            avatar: otherUser.avatar,
            verified: otherUser.verified,
            role: otherUser.role,
            online: true,
          },
          lastMessage: lastMessage
            ? {
                id: lastMessage.id,
                text: lastMessage.mediaType ? `[${lastMessage.mediaType.toUpperCase()}] ${lastMessage.text}` : lastMessage.text,
                timestamp: lastMessage.timestamp,
                isSender: lastMessage.senderId === currentUserId,
                status: lastMessage.status,
                createdAt: lastMessage.createdAt,
              }
            : {
                id: "",
                text: "Start a conversation on Connectify ✨",
                timestamp: "New",
                isSender: false,
                status: "sent",
                createdAt: "",
              },
          lastTimestamp,
          unreadCount: threadMessages.filter((m) => m.receiverId === currentUserId && !m.isRead).length,
          isPinned: setting?.isPinned || false,
          isMuted: setting?.isMuted || false,
          isArchived: setting?.isArchived || false,
          canMessage: perm.allowed,
          permissionReason: perm.reason,
        };
      })
      // Only include conversations that have at least 1 message or canMessage is true
      .filter((c) => c.lastTimestamp > 0 || c.canMessage);

    // Sort: Pinned first, then newest active
    conversations.sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
      return b.lastTimestamp - a.lastTimestamp;
    });

    const totalUnreadCount = conversations.reduce((acc, c) => acc + c.unreadCount, 0);

    return res.status(200).json({
      success: true,
      conversations,
      totalUnreadCount,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET MESSAGES BETWEEN CURRENT USER AND RECIPIENT
 */
export const getMessagesWithUser = (req: AuthenticatedRequest, res: Response) => {
  try {
    const currentUserId = req.user?.id || "u_1";
    const { recipientId } = req.params;

    const recipient = usersDb.find((u) => u.id === recipientId || u.username.toLowerCase() === recipientId.toLowerCase());
    const targetId = recipient ? recipient.id : recipientId;

    const perm = checkMessagePermission(currentUserId, targetId);

    const thread = messagesDb.filter(
      (m) =>
        ((m.senderId === currentUserId && m.receiverId === targetId) ||
          (m.senderId === targetId && m.receiverId === currentUserId)) &&
        !(m.deletedForUserIds || []).includes(currentUserId)
    );

    thread.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

    // Mark messages received by current user as read and "seen"
    thread.forEach((m) => {
      if (m.receiverId === currentUserId) {
        m.isRead = true;
        m.status = "seen";
      }
    });

    // Check typing
    const recipientTyping = typingDb[targetId];
    const isTyping =
      !!recipientTyping &&
      recipientTyping.recipientId === currentUserId &&
      recipientTyping.isTyping &&
      Date.now() - recipientTyping.timestamp < 4500;

    return res.status(200).json({
      success: true,
      recipient: recipient
        ? {
            id: recipient.id,
            username: recipient.username,
            fullname: recipient.fullname,
            avatar: recipient.avatar,
            role: recipient.role,
            online: true,
          }
        : null,
      messages: thread,
      isTyping,
      canMessage: perm.allowed,
      permissionReason: perm.reason,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * SEND A MESSAGE TO RECIPIENT
 */
export const sendMessage = (req: AuthenticatedRequest, res: Response) => {
  try {
    const currentUserId = req.user?.id || "u_1";
    const { recipientId, text, mediaUrl, mediaType, replyTo } = req.body;

    const recipient = usersDb.find((u) => u.id === recipientId || u.username.toLowerCase() === recipientId.toLowerCase());
    const targetId = recipient ? recipient.id : recipientId;

    // Check messaging permissions
    const perm = checkMessagePermission(currentUserId, targetId);
    if (!perm.allowed) {
      return res.status(403).json({ success: false, message: perm.reason || "Messaging not allowed." });
    }

    if (!text && !mediaUrl) {
      return res.status(400).json({ success: false, message: "Message content or media is required." });
    }

    const newMessage: MessageRecord = {
      id: `m_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      senderId: currentUserId,
      receiverId: targetId,
      text: (text || "").trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      isRead: false,
      status: "delivered", // Immediately delivered
      createdAt: new Date().toISOString(),
      mediaUrl,
      mediaType,
      replyTo,
      reactions: [],
      deletedForUserIds: [],
    };

    messagesDb.push(newMessage);

    // Clear typing status
    typingDb[currentUserId] = {
      recipientId: targetId,
      isTyping: false,
      timestamp: 0,
    };

    return res.status(201).json({
      success: true,
      message: newMessage,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * DELETE MESSAGE (FOR ME OR FOR EVERYONE)
 */
export const deleteMessage = (req: AuthenticatedRequest, res: Response) => {
  try {
    const currentUserId = req.user?.id || "u_1";
    const { messageId } = req.params;
    const { forEveryone } = req.query; // ?forEveryone=true

    const msg = messagesDb.find((m) => m.id === messageId);
    if (!msg) {
      return res.status(404).json({ success: false, message: "Message not found." });
    }

    if (forEveryone === "true") {
      if (msg.senderId !== currentUserId) {
        return res.status(403).json({ success: false, message: "Only sender can unsend for everyone." });
      }
      const index = messagesDb.indexOf(msg);
      if (index !== -1) messagesDb.splice(index, 1);
    } else {
      // Delete for me
      if (!msg.deletedForUserIds) msg.deletedForUserIds = [];
      if (!msg.deletedForUserIds.includes(currentUserId)) {
        msg.deletedForUserIds.push(currentUserId);
      }
    }

    return res.status(200).json({ success: true, message: "Message deleted.", messageId });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * DELETE ENTIRE CONVERSATION
 */
export const deleteConversation = (req: AuthenticatedRequest, res: Response) => {
  try {
    const currentUserId = req.user?.id || "u_1";
    const { recipientId } = req.params;

    const recipient = usersDb.find((u) => u.id === recipientId || u.username.toLowerCase() === recipientId.toLowerCase());
    const targetId = recipient ? recipient.id : recipientId;

    messagesDb.forEach((m) => {
      if ((m.senderId === currentUserId && m.receiverId === targetId) || (m.senderId === targetId && m.receiverId === currentUserId)) {
        if (!m.deletedForUserIds) m.deletedForUserIds = [];
        if (!m.deletedForUserIds.includes(currentUserId)) {
          m.deletedForUserIds.push(currentUserId);
        }
      }
    });

    return res.status(200).json({ success: true, message: "Conversation deleted.", recipientId: targetId });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * TOGGLE MESSAGE REACTION
 */
export const toggleMessageReaction = (req: AuthenticatedRequest, res: Response) => {
  try {
    const currentUserId = req.user?.id || "u_1";
    const { messageId } = req.params;
    const { emoji } = req.body;

    if (!emoji) {
      return res.status(400).json({ success: false, message: "Emoji parameter is required." });
    }

    const msg = messagesDb.find((m) => m.id === messageId);
    if (!msg) {
      return res.status(404).json({ success: false, message: "Message not found." });
    }

    if (!msg.reactions) msg.reactions = [];

    const existingIndex = msg.reactions.findIndex((r) => r.userId === currentUserId && r.emoji === emoji);

    if (existingIndex !== -1) {
      msg.reactions.splice(existingIndex, 1);
    } else {
      const prevIndex = msg.reactions.findIndex((r) => r.userId === currentUserId);
      if (prevIndex !== -1) msg.reactions.splice(prevIndex, 1);
      msg.reactions.push({ emoji, userId: currentUserId });
    }

    return res.status(200).json({
      success: true,
      messageId: msg.id,
      reactions: msg.reactions,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * PIN / MUTE / ARCHIVE CONVERSATION
 */
export const toggleConversationSetting = (req: AuthenticatedRequest, res: Response) => {
  try {
    const currentUserId = req.user?.id || "u_1";
    const { recipientId } = req.params;
    const { isPinned, isMuted, isArchived } = req.body;

    let setting = conversationSettingsDb.find((s) => s.userId === currentUserId && s.targetId === recipientId);
    if (!setting) {
      setting = { userId: currentUserId, targetId: recipientId };
      conversationSettingsDb.push(setting);
    }

    if (typeof isPinned === "boolean") setting.isPinned = isPinned;
    if (typeof isMuted === "boolean") setting.isMuted = isMuted;
    if (typeof isArchived === "boolean") setting.isArchived = isArchived;

    return res.status(200).json({ success: true, setting });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

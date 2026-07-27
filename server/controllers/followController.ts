import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/authMiddleware.js";
import { usersDb, UserRecord } from "./authController.js";

export interface FollowRequestRecord {
  id: string;
  requesterId: string;
  targetId: string;
  status: "pending" | "accepted" | "declined";
  createdAt: string;
}

export interface FollowerRecord {
  id: string;
  followerId: string;
  followingId: string;
  createdAt: string;
}

export interface BlockRecord {
  id: string;
  blockerId: string;
  blockedId: string;
  createdAt: string;
}

export interface ReportRecord {
  id: string;
  reporterId: string;
  reportedId: string;
  reason: string;
  createdAt: string;
}

export interface NotificationRecord {
  id: string;
  recipientId: string;
  senderId: string;
  type: "follow_request" | "follow_accept" | "new_follower" | "new_message" | "like" | "comment" | "mention";
  text: string;
  read: boolean;
  createdAt: string;
}

export interface UserPrivacyRecord {
  userId: string;
  isPrivate: boolean;
  allowMessagesFrom: "everyone" | "following" | "followers" | "nobody";
}

// In-Memory Database Stores
export const followRequestsDb: FollowRequestRecord[] = [];
export const followersDb: FollowerRecord[] = [
  // Seed initial relationships
  { id: "f_1", followerId: "u_2", followingId: "u_1", createdAt: new Date().toISOString() },
  { id: "f_2", followerId: "u_3", followingId: "u_1", createdAt: new Date().toISOString() },
  { id: "f_3", followerId: "u_1", followingId: "u_2", createdAt: new Date().toISOString() },
];
export const blockedUsersDb: BlockRecord[] = [];
export const reportsDb: ReportRecord[] = [];
export const notificationsDb: NotificationRecord[] = [];

export const userPrivacyDb: Record<string, UserPrivacyRecord> = {
  u_1: { userId: "u_1", isPrivate: false, allowMessagesFrom: "everyone" },
  u_2: { userId: "u_2", isPrivate: false, allowMessagesFrom: "everyone" },
  u_3: { userId: "u_3", isPrivate: true, allowMessagesFrom: "followers" },
};

export const getOrCreatePrivacy = (userId: string): UserPrivacyRecord => {
  if (!userPrivacyDb[userId]) {
    userPrivacyDb[userId] = {
      userId,
      isPrivate: false,
      allowMessagesFrom: "everyone",
    };
  }
  return userPrivacyDb[userId];
};

/**
 * GET RELATIONSHIP WITH TARGET USER
 */
export const getUserRelationship = (req: AuthenticatedRequest, res: Response) => {
  try {
    const currentUserId = req.user?.id || "u_1";
    const { targetUserId } = req.params;

    const targetUser = usersDb.find((u) => u.id === targetUserId || u.username.toLowerCase() === targetUserId.toLowerCase());
    if (!targetUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const actualTargetId = targetUser.id;
    const isSelf = currentUserId === actualTargetId;

    const isFollowing = followersDb.some((f) => f.followerId === currentUserId && f.followingId === actualTargetId);
    const isFollower = followersDb.some((f) => f.followerId === actualTargetId && f.followingId === currentUserId);
    const pendingRequest = followRequestsDb.find((r) => r.requesterId === currentUserId && r.targetId === actualTargetId && r.status === "pending");
    const isRequested = !!pendingRequest;
    const isBlocked = blockedUsersDb.some((b) => (b.blockerId === currentUserId && b.blockedId === actualTargetId) || (b.blockerId === actualTargetId && b.blockedId === currentUserId));

    const privacy = getOrCreatePrivacy(actualTargetId);

    // Evaluate message permission
    let canMessage = false;
    if (!isBlocked && !isSelf) {
      if (privacy.allowMessagesFrom === "everyone") {
        canMessage = !privacy.isPrivate || isFollowing;
      } else if (privacy.allowMessagesFrom === "followers") {
        canMessage = isFollower; // Target is followed by current user
      } else if (privacy.allowMessagesFrom === "following") {
        canMessage = isFollowing; // Current user follows target
      } else if (privacy.allowMessagesFrom === "nobody") {
        canMessage = false;
      }
    }

    return res.status(200).json({
      success: true,
      targetUser: {
        id: targetUser.id,
        username: targetUser.username,
        fullname: targetUser.fullname,
        avatar: targetUser.avatar,
        bio: targetUser.bio,
        followersCount: followersDb.filter((f) => f.followingId === actualTargetId).length,
        followingCount: followersDb.filter((f) => f.followerId === actualTargetId).length,
        postsCount: targetUser.postsCount,
        verified: targetUser.verified,
        isPrivate: privacy.isPrivate,
      },
      relationship: {
        isSelf,
        isFollowing,
        isFollower,
        isRequested,
        isBlocked,
        isPrivate: privacy.isPrivate,
        canMessage,
        requestId: pendingRequest?.id,
      },
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * FOLLOW USER / SEND FOLLOW REQUEST
 */
export const followUser = (req: AuthenticatedRequest, res: Response) => {
  try {
    const currentUserId = req.user?.id || "u_1";
    const { targetUserId } = req.params;

    const currentUser = usersDb.find((u) => u.id === currentUserId);
    const targetUser = usersDb.find((u) => u.id === targetUserId || u.username.toLowerCase() === targetUserId.toLowerCase());

    if (!targetUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const actualTargetId = targetUser.id;
    if (currentUserId === actualTargetId) {
      return res.status(400).json({ success: false, message: "Cannot follow yourself" });
    }

    // Check if blocked
    const isBlocked = blockedUsersDb.some((b) => (b.blockerId === currentUserId && b.blockedId === actualTargetId) || (b.blockerId === actualTargetId && b.blockedId === currentUserId));
    if (isBlocked) {
      return res.status(403).json({ success: false, message: "Unable to complete request" });
    }

    // Check if already following
    const alreadyFollowing = followersDb.some((f) => f.followerId === currentUserId && f.followingId === actualTargetId);
    if (alreadyFollowing) {
      return res.status(200).json({ success: true, status: "following" });
    }

    const privacy = getOrCreatePrivacy(actualTargetId);

    if (privacy.isPrivate) {
      // Private account: Create Follow Request
      const existingRequest = followRequestsDb.find((r) => r.requesterId === currentUserId && r.targetId === actualTargetId && r.status === "pending");
      if (!existingRequest) {
        const reqRecord: FollowRequestRecord = {
          id: `fr_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
          requesterId: currentUserId,
          targetId: actualTargetId,
          status: "pending",
          createdAt: new Date().toISOString(),
        };
        followRequestsDb.push(reqRecord);

        // Notify target user
        notificationsDb.push({
          id: `n_${Date.now()}`,
          recipientId: actualTargetId,
          senderId: currentUserId,
          type: "follow_request",
          text: `@${currentUser?.username || "Someone"} requested to follow you.`,
          read: false,
          createdAt: new Date().toISOString(),
        });
      }
      return res.status(200).json({ success: true, status: "requested", message: "Follow request sent" });
    } else {
      // Public account: Direct follow
      followersDb.push({
        id: `f_${Date.now()}`,
        followerId: currentUserId,
        followingId: actualTargetId,
        createdAt: new Date().toISOString(),
      });

      // Update counters
      if (currentUser) currentUser.followingCount = followersDb.filter((f) => f.followerId === currentUserId).length;
      targetUser.followersCount = followersDb.filter((f) => f.followingId === actualTargetId).length;

      // Notify target
      notificationsDb.push({
        id: `n_${Date.now()}`,
        recipientId: actualTargetId,
        senderId: currentUserId,
        type: "new_follower",
        text: `@${currentUser?.username || "Someone"} started following you.`,
        read: false,
        createdAt: new Date().toISOString(),
      });

      return res.status(200).json({ success: true, status: "following", message: "Followed successfully" });
    }
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * UNFOLLOW / CANCEL FOLLOW REQUEST
 */
export const unfollowUser = (req: AuthenticatedRequest, res: Response) => {
  try {
    const currentUserId = req.user?.id || "u_1";
    const { targetUserId } = req.params;

    const currentUser = usersDb.find((u) => u.id === currentUserId);
    const targetUser = usersDb.find((u) => u.id === targetUserId || u.username.toLowerCase() === targetUserId.toLowerCase());

    const actualTargetId = targetUser?.id || targetUserId;

    // Remove from followersDb
    const fIndex = followersDb.findIndex((f) => f.followerId === currentUserId && f.followingId === actualTargetId);
    if (fIndex !== -1) {
      followersDb.splice(fIndex, 1);
    }

    // Remove from followRequestsDb
    const reqIndex = followRequestsDb.findIndex((r) => r.requesterId === currentUserId && r.targetId === actualTargetId);
    if (reqIndex !== -1) {
      followRequestsDb.splice(reqIndex, 1);
    }

    // Update counters
    if (currentUser) currentUser.followingCount = followersDb.filter((f) => f.followerId === currentUserId).length;
    if (targetUser) targetUser.followersCount = followersDb.filter((f) => f.followingId === actualTargetId).length;

    return res.status(200).json({ success: true, status: "follow", message: "Unfollowed successfully" });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * RESPOND TO FOLLOW REQUEST (ACCEPT / DECLINE)
 */
export const respondToFollowRequest = (req: AuthenticatedRequest, res: Response) => {
  try {
    const currentUserId = req.user?.id || "u_1";
    const { requestId } = req.params;
    const { action } = req.body; // "accept" | "decline"

    const requestIndex = followRequestsDb.findIndex((r) => r.id === requestId && r.targetId === currentUserId);
    if (requestIndex === -1) {
      return res.status(404).json({ success: false, message: "Follow request not found" });
    }

    const reqRecord = followRequestsDb[requestIndex];
    if (action === "accept") {
      reqRecord.status = "accepted";

      // Add to followersDb if not already present
      if (!followersDb.some((f) => f.followerId === reqRecord.requesterId && f.followingId === currentUserId)) {
        followersDb.push({
          id: `f_${Date.now()}`,
          followerId: reqRecord.requesterId,
          followingId: currentUserId,
          createdAt: new Date().toISOString(),
        });
      }

      // Update counters
      const requester = usersDb.find((u) => u.id === reqRecord.requesterId);
      const target = usersDb.find((u) => u.id === currentUserId);
      if (requester) requester.followingCount = followersDb.filter((f) => f.followerId === reqRecord.requesterId).length;
      if (target) target.followersCount = followersDb.filter((f) => f.followingId === currentUserId).length;

      // Notify requester that request was accepted
      notificationsDb.push({
        id: `n_${Date.now()}`,
        recipientId: reqRecord.requesterId,
        senderId: currentUserId,
        type: "follow_accept",
        text: `@${target?.username || "User"} accepted your follow request.`,
        read: false,
        createdAt: new Date().toISOString(),
      });
    } else {
      reqRecord.status = "declined";
    }

    // Clean up processed request
    followRequestsDb.splice(requestIndex, 1);

    return res.status(200).json({
      success: true,
      message: `Follow request ${action}ed`,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET PENDING FOLLOW REQUESTS FOR CURRENT USER
 */
export const getPendingFollowRequests = (req: AuthenticatedRequest, res: Response) => {
  try {
    const currentUserId = req.user?.id || "u_1";

    const requests = followRequestsDb
      .filter((r) => r.targetId === currentUserId && r.status === "pending")
      .map((r) => {
        const requester = usersDb.find((u) => u.id === r.requesterId);
        return {
          id: r.id,
          createdAt: r.createdAt,
          requester: requester
            ? {
                id: requester.id,
                username: requester.username,
                fullname: requester.fullname,
                avatar: requester.avatar,
                verified: requester.verified,
              }
            : null,
        };
      })
      .filter((r) => r.requester !== null);

    return res.status(200).json({ success: true, requests });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET FOLLOWERS OF A USER
 */
export const getUserFollowers = (req: AuthenticatedRequest, res: Response) => {
  try {
    const currentUserId = req.user?.id || "u_1";
    const { targetUserId } = req.params;

    const targetUser = usersDb.find((u) => u.id === targetUserId || u.username.toLowerCase() === targetUserId.toLowerCase());
    const actualTargetId = targetUser?.id || targetUserId;

    const followerRecords = followersDb.filter((f) => f.followingId === actualTargetId);
    const followers = followerRecords
      .map((f) => {
        const user = usersDb.find((u) => u.id === f.followerId);
        if (!user) return null;
        const isFollowingBack = followersDb.some((fl) => fl.followerId === currentUserId && fl.followingId === user.id);
        return {
          id: user.id,
          username: user.username,
          fullname: user.fullname,
          avatar: user.avatar,
          verified: user.verified,
          isFollowingBack,
        };
      })
      .filter(Boolean);

    return res.status(200).json({ success: true, followers });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET FOLLOWING OF A USER
 */
export const getUserFollowing = (req: AuthenticatedRequest, res: Response) => {
  try {
    const currentUserId = req.user?.id || "u_1";
    const { targetUserId } = req.params;

    const targetUser = usersDb.find((u) => u.id === targetUserId || u.username.toLowerCase() === targetUserId.toLowerCase());
    const actualTargetId = targetUser?.id || targetUserId;

    const followingRecords = followersDb.filter((f) => f.followerId === actualTargetId);
    const following = followingRecords
      .map((f) => {
        const user = usersDb.find((u) => u.id === f.followingId);
        if (!user) return null;
        const isFollowing = followersDb.some((fl) => fl.followerId === currentUserId && fl.followingId === user.id);
        return {
          id: user.id,
          username: user.username,
          fullname: user.fullname,
          avatar: user.avatar,
          verified: user.verified,
          isFollowing,
        };
      })
      .filter(Boolean);

    return res.status(200).json({ success: true, following });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * REMOVE FOLLOWER
 */
export const removeFollower = (req: AuthenticatedRequest, res: Response) => {
  try {
    const currentUserId = req.user?.id || "u_1";
    const { followerId } = req.params;

    const idx = followersDb.findIndex((f) => f.followerId === followerId && f.followingId === currentUserId);
    if (idx !== -1) {
      followersDb.splice(idx, 1);
    }

    const currentUser = usersDb.find((u) => u.id === currentUserId);
    if (currentUser) {
      currentUser.followersCount = followersDb.filter((f) => f.followingId === currentUserId).length;
    }

    return res.status(200).json({ success: true, message: "Follower removed" });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * BLOCK USER
 */
export const blockUser = (req: AuthenticatedRequest, res: Response) => {
  try {
    const currentUserId = req.user?.id || "u_1";
    const { targetUserId } = req.params;

    if (currentUserId === targetUserId) {
      return res.status(400).json({ success: false, message: "Cannot block yourself" });
    }

    if (!blockedUsersDb.some((b) => b.blockerId === currentUserId && b.blockedId === targetUserId)) {
      blockedUsersDb.push({
        id: `b_${Date.now()}`,
        blockerId: currentUserId,
        blockedId: targetUserId,
        createdAt: new Date().toISOString(),
      });
    }

    // Remove any follower/following connections
    const f1 = followersDb.findIndex((f) => f.followerId === currentUserId && f.followingId === targetUserId);
    if (f1 !== -1) followersDb.splice(f1, 1);
    const f2 = followersDb.findIndex((f) => f.followerId === targetUserId && f.followingId === currentUserId);
    if (f2 !== -1) followersDb.splice(f2, 1);

    return res.status(200).json({ success: true, message: "User blocked" });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * UNBLOCK USER
 */
export const unblockUser = (req: AuthenticatedRequest, res: Response) => {
  try {
    const currentUserId = req.user?.id || "u_1";
    const { targetUserId } = req.params;

    const idx = blockedUsersDb.findIndex((b) => b.blockerId === currentUserId && b.blockedId === targetUserId);
    if (idx !== -1) {
      blockedUsersDb.splice(idx, 1);
    }

    return res.status(200).json({ success: true, message: "User unblocked" });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * REPORT USER
 */
export const reportUser = (req: AuthenticatedRequest, res: Response) => {
  try {
    const currentUserId = req.user?.id || "u_1";
    const { targetUserId } = req.params;
    const { reason = "Inappropriate content" } = req.body;

    reportsDb.push({
      id: `rep_${Date.now()}`,
      reporterId: currentUserId,
      reportedId: targetUserId,
      reason,
      createdAt: new Date().toISOString(),
    });

    return res.status(200).json({ success: true, message: "Report submitted" });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET AND UPDATE PRIVACY SETTINGS
 */
export const getPrivacySettings = (req: AuthenticatedRequest, res: Response) => {
  try {
    const currentUserId = req.user?.id || "u_1";
    const privacy = getOrCreatePrivacy(currentUserId);
    return res.status(200).json({ success: true, privacy });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updatePrivacySettings = (req: AuthenticatedRequest, res: Response) => {
  try {
    const currentUserId = req.user?.id || "u_1";
    const { isPrivate, allowMessagesFrom } = req.body;

    const privacy = getOrCreatePrivacy(currentUserId);
    if (typeof isPrivate === "boolean") privacy.isPrivate = isPrivate;
    if (allowMessagesFrom) privacy.allowMessagesFrom = allowMessagesFrom;

    return res.status(200).json({ success: true, privacy });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET USER NOTIFICATIONS
 */
export const getUserNotifications = (req: AuthenticatedRequest, res: Response) => {
  try {
    const currentUserId = req.user?.id || "u_1";

    const notifs = notificationsDb
      .filter((n) => n.recipientId === currentUserId)
      .map((n) => {
        const sender = usersDb.find((u) => u.id === n.senderId);
        return {
          id: n.id,
          type: n.type,
          senderName: sender?.fullname || sender?.username || "Someone",
          senderAvatar: sender?.avatar || "",
          text: n.text,
          createdAt: n.createdAt,
          read: n.read,
        };
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return res.status(200).json({ success: true, notifications: notifs });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * UPDATE USER PROFILE (BIO, PICTURE, ETC)
 */
export const updateUserProfile = (req: AuthenticatedRequest, res: Response) => {
  try {
    const currentUserId = req.user?.id || "u_1";
    const { fullname, bio, avatar, coverPhoto, website } = req.body;

    const user = usersDb.find((u) => u.id === currentUserId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (fullname !== undefined) user.fullname = fullname;
    if (bio !== undefined) user.bio = bio;
    if (avatar !== undefined) user.avatar = avatar;
    if (coverPhoto !== undefined) user.coverPhoto = coverPhoto;

    const { password, ...sanitized } = user;
    return res.status(200).json({ success: true, user: sanitized });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

import { Router } from "express";
import { getAllUsers, getUserByUsername, searchDatabase } from "../controllers/userController.js";
import {
  getUserRelationship,
  followUser,
  unfollowUser,
  respondToFollowRequest,
  getPendingFollowRequests,
  getUserFollowers,
  getUserFollowing,
  removeFollower,
  blockUser,
  unblockUser,
  reportUser,
  getPrivacySettings,
  updatePrivacySettings,
  getUserNotifications,
  updateUserProfile,
} from "../controllers/followController.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = Router();

// Base user discovery
router.get("/", getAllUsers);
router.get("/search", searchDatabase);

// Follow requests & privacy settings
router.get("/follow-requests", verifyToken, getPendingFollowRequests);
router.post("/follow-requests/:requestId/respond", verifyToken, respondToFollowRequest);
router.get("/me/privacy", verifyToken, getPrivacySettings);
router.put("/me/privacy", verifyToken, updatePrivacySettings);
router.put("/me/profile", verifyToken, updateUserProfile);

// Followers / Following management
router.delete("/followers/:followerId", verifyToken, removeFollower);

// Target user relationship & actions
router.get("/:targetUserId/relationship", verifyToken, getUserRelationship);
router.post("/:targetUserId/follow", verifyToken, followUser);
router.delete("/:targetUserId/unfollow", verifyToken, unfollowUser);
router.get("/:targetUserId/followers", verifyToken, getUserFollowers);
router.get("/:targetUserId/following", verifyToken, getUserFollowing);

// Block & Report
router.post("/:targetUserId/block", verifyToken, blockUser);
router.delete("/:targetUserId/block", verifyToken, unblockUser);
router.post("/:targetUserId/report", verifyToken, reportUser);

// Target user profile lookup
router.get("/:username", getUserByUsername);

export default router;

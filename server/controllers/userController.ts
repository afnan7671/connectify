import { Response } from "express";
import { AuthenticatedRequest } from "../middleware/authMiddleware.js";
import { usersDb } from "./authController.js";
import { postsDb } from "./postController.js";

/**
 * GET ALL REGISTERED USERS
 */
export const getAllUsers = (req: AuthenticatedRequest, res: Response) => {
  try {
    const sanitizedUsers = usersDb.map(({ password, ...u }) => u);
    return res.status(200).json({
      success: true,
      users: sanitizedUsers,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET USER BY USERNAME OR ID
 */
export const getUserByUsername = (req: AuthenticatedRequest, res: Response) => {
  try {
    const { username } = req.params;
    const clean = username.toLowerCase();

    const user = usersDb.find(
      (u) => u.username.toLowerCase() === clean || u.id.toLowerCase() === clean
    );

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const { password, ...sanitized } = user;
    const userPosts = postsDb.filter((p) => p.userId === user.id || p.username.toLowerCase() === clean);

    return res.status(200).json({
      success: true,
      user: sanitized,
      posts: userPosts,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * SEARCH USERS AND POSTS
 */
export const searchDatabase = (req: AuthenticatedRequest, res: Response) => {
  try {
    const query = ((req.query.q as string) || "").trim().toLowerCase();

    if (!query) {
      const sanitizedUsers = usersDb.map(({ password, ...u }) => u);
      return res.status(200).json({
        success: true,
        users: sanitizedUsers.slice(0, 5),
        posts: postsDb.slice(0, 5),
      });
    }

    // Search Users
    const matchedUsers = usersDb
      .filter(
        (u) =>
          u.username.toLowerCase().includes(query) ||
          u.fullname?.toLowerCase().includes(query) ||
          u.email.toLowerCase().includes(query) ||
          u.bio?.toLowerCase().includes(query)
      )
      .map(({ password, ...u }) => u);

    // Search Posts
    const matchedPosts = postsDb.filter(
      (p) =>
        p.caption.toLowerCase().includes(query) ||
        p.username.toLowerCase().includes(query) ||
        p.location?.toLowerCase().includes(query) ||
        p.hashtags.some((h) => h.toLowerCase().includes(query))
    );

    return res.status(200).json({
      success: true,
      query,
      users: matchedUsers,
      posts: matchedPosts,
    });
  } catch (error: any) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

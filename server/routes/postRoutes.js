import { Router } from "express";
import { getPosts, createPost, toggleLikePost, addComment } from "../controllers/postController.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", getPosts);
router.post("/", verifyToken, createPost);
router.post("/:id/like", verifyToken, toggleLikePost);
router.post("/:id/comment", verifyToken, addComment);

export default router;

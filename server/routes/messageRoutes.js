import { Router } from "express";
import { getConversations, getMessagesWithUser, sendMessage } from "../controllers/messageController.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/conversations", verifyToken, getConversations);
router.get("/:recipientId", verifyToken, getMessagesWithUser);
router.post("/", verifyToken, sendMessage);

export default router;

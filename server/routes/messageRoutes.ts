import { Router } from "express";
import {
  getConversations,
  getMessagesWithUser,
  sendMessage,
  deleteMessage,
  deleteConversation,
  setTypingStatus,
  toggleMessageReaction,
  toggleConversationSetting,
} from "../controllers/messageController.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/conversations", verifyToken, getConversations);
router.post("/typing", verifyToken, setTypingStatus);
router.get("/:recipientId", verifyToken, getMessagesWithUser);
router.post("/", verifyToken, sendMessage);
router.post("/msg/:messageId/react", verifyToken, toggleMessageReaction);
router.delete("/msg/:messageId", verifyToken, deleteMessage);
router.delete("/thread/:recipientId", verifyToken, deleteConversation);
router.post("/thread/:recipientId/settings", verifyToken, toggleConversationSetting);

export default router;

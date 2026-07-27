import { Router } from "express";
import { signUp, login, googleLogin, getMe } from "../controllers/authController.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = Router();

/**
 * AUTHENTICATION ROUTES
 */

// Public Auth Endpoints
router.post("/signup", signUp);
router.post("/register", signUp);
router.post("/login", login);
router.post("/google", googleLogin);

// Protected Auth Endpoints using verifyToken middleware
router.get("/me", verifyToken, getMe);
router.get("/verify-token", verifyToken, (req, res) => {
  return res.status(200).json({
    success: true,
    valid: true,
    message: "Token is active and valid.",
    user: (req as any).user,
  });
});

export default router;

import { Router } from "express";
import { signUp, login, googleLogin, getMe } from "../controllers/authController.js";
import { verifyToken } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/signup", signUp);
router.post("/register", signUp);
router.post("/login", login);
router.post("/google", googleLogin);

router.get("/me", verifyToken, getMe);
router.get("/verify-token", verifyToken, (req, res) => {
  return res.status(200).json({
    success: true,
    valid: true,
    message: "Token is active and valid.",
    user: req.user,
  });
});

export default router;

import { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { JWT_SECRET, AuthenticatedRequest } from "../middleware/authMiddleware.js";

// In-memory User Database seeded with pre-hashed default demo accounts
export interface UserRecord {
  id: string;
  username: string;
  fullname: string;
  email: string;
  password: string; // bcrypt hash
  avatar: string;
  coverPhoto?: string;
  bio?: string;
  role: "user" | "moderator" | "admin";
  verified: boolean;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  completionScore: number;
  badges: string[];
  createdAt: string;
}

const DEFAULT_PASSWORD_HASH = bcrypt.hashSync("password123", 10);

export const usersDb: UserRecord[] = [
  {
    id: "u_1",
    username: "alex_vance",
    fullname: "Alex Vance",
    email: "alex@connectify.io",
    password: DEFAULT_PASSWORD_HASH,
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
    coverPhoto: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80",
    bio: "Senior Product Designer & Creative Technologist. Building the future of digital luxury interfaces. ✨",
    role: "admin",
    verified: true,
    followersCount: 14200,
    followingCount: 428,
    postsCount: 184,
    completionScore: 95,
    badges: ["FOUNDER", "TOP CREATOR", "VERIFIED"],
    createdAt: new Date().toISOString(),
  },
  {
    id: "u_2",
    username: "marcus_3d",
    fullname: "Marcus Thorne",
    email: "marcus@connectify.io",
    password: DEFAULT_PASSWORD_HASH,
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80",
    role: "moderator",
    verified: true,
    followersCount: 8900,
    followingCount: 312,
    postsCount: 96,
    completionScore: 88,
    badges: ["MODERATOR", "3D ARTIST"],
    createdAt: new Date().toISOString(),
  },
  {
    id: "u_3",
    username: "sarah_creates",
    fullname: "Sarah Jenkins",
    email: "sarah@connectify.io",
    password: DEFAULT_PASSWORD_HASH,
    avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400&auto=format&fit=crop&q=80",
    role: "user",
    verified: true,
    followersCount: 22400,
    followingCount: 512,
    postsCount: 210,
    completionScore: 92,
    badges: ["FEATURED ARTIST"],
    createdAt: new Date().toISOString(),
  },
];

/**
 * SIGN UP CONTROLLER
 * Registers a new user with bcrypt password hashing and returns JWT token
 */
export const signUp = async (req: Request, res: Response) => {
  try {
    const { username, fullname, email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanUsername = (username || cleanEmail.split("@")[0]).trim().toLowerCase();

    // Check if user already exists
    const existingUser = usersDb.find(
      (u) => u.email.toLowerCase() === cleanEmail || u.username.toLowerCase() === cleanUsername
    );

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User with this email or username already exists.",
      });
    }

    // Hash password using bcrypt
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const newUser: UserRecord = {
      id: `u_${Date.now()}`,
      username: cleanUsername,
      fullname: fullname || username || cleanEmail.split("@")[0],
      email: cleanEmail,
      password: hashedPassword,
      avatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&auto=format&fit=crop&q=80`,
      coverPhoto: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=80",
      bio: "Hello, I am new to Connectify! ✨",
      role: role && ["user", "moderator", "admin"].includes(role) ? role : "user",
      verified: true,
      followersCount: 0,
      followingCount: 0,
      postsCount: 0,
      completionScore: 80,
      badges: ["NEW MEMBER"],
      createdAt: new Date().toISOString(),
    };

    usersDb.push(newUser);

    // Generate JWT Session Token
    const token = jwt.sign(
      {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role,
      },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Exclude password from response
    const { password: _, ...userWithoutPassword } = newUser;

    return res.status(201).json({
      success: true,
      message: "Account created successfully!",
      token,
      user: userWithoutPassword,
    });
  } catch (error: any) {
    console.error("SignUp Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error during registration.",
      error: error.message,
    });
  }
};

/**
 * LOGIN CONTROLLER
 * Authenticates user credentials with bcrypt comparison and returns JWT token
 */
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    // Find user by email or username
    const user = usersDb.find(
      (u) => u.email.toLowerCase() === cleanEmail || u.username.toLowerCase() === cleanEmail
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email/username or password.",
      });
    }

    // Compare hashed password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email/username or password.",
      });
    }

    // Generate JWT Session Token
    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    const { password: _, ...userWithoutPassword } = user;

    return res.status(200).json({
      success: true,
      message: "Login successful!",
      token,
      user: userWithoutPassword,
    });
  } catch (error: any) {
    console.error("Login Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal server error during login.",
      error: error.message,
    });
  }
};

/**
 * GOOGLE OAUTH LOGIN CONTROLLER
 */
export const googleLogin = async (req: Request, res: Response) => {
  try {
    const { email, name, googleId, avatar } = req.body;
    const cleanEmail = (email || "google_user@connectify.io").trim().toLowerCase();

    let user = usersDb.find((u) => u.email.toLowerCase() === cleanEmail);

    if (!user) {
      const hashedPassword = await bcrypt.hash(`google_${Date.now()}`, 10);
      user = {
        id: `u_g_${Date.now()}`,
        username: cleanEmail.split("@")[0],
        fullname: name || "Google User",
        email: cleanEmail,
        password: hashedPassword,
        avatar: avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&auto=format&fit=crop&q=80",
        role: "user",
        verified: true,
        followersCount: 12,
        followingCount: 5,
        postsCount: 2,
        completionScore: 90,
        badges: ["GOOGLE VERIFIED"],
        createdAt: new Date().toISOString(),
      };
      usersDb.push(user);
    }

    const token = jwt.sign(
      {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    const { password: _, ...userWithoutPassword } = user;

    return res.status(200).json({
      success: true,
      message: "Google OAuth authentication successful!",
      token,
      user: userWithoutPassword,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: "Google authentication failed.",
      error: error.message,
    });
  }
};

/**
 * GET ME (GET CURRENT LOGGED IN USER)
 * Protected route using verifyToken middleware
 */
export const getMe = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized request.",
      });
    }

    const user = usersDb.find((u) => u.id === req.user?.id || u.email === req.user?.email);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User profile not found.",
      });
    }

    const { password: _, ...userWithoutPassword } = user;

    return res.status(200).json({
      success: true,
      user: userWithoutPassword,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch user session.",
      error: error.message,
    });
  }
};

import { Router } from "express";
import { getAllUsers, getUserByUsername, searchDatabase } from "../controllers/userController.js";

const router = Router();

router.get("/", getAllUsers);
router.get("/search", searchDatabase);
router.get("/:username", getUserByUsername);

export default router;

import express from  "express";

import { createUser, loginUser, getUserData } from "../controllers/userController.js";
import { authenticateUser } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/createUser", createUser)
router.post("/loginUser", loginUser)
router.get("/stats", authenticateUser, getUserData)

export default router
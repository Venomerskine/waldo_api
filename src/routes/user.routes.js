import express from  "express";

import { createUser, loginUser, getUserData, getLeaderboard } from "../controllers/userController.js";
import { authenticateUser, optionalAuthenticateUser } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/createUser", createUser)
router.post("/loginUser", loginUser)
router.get("/stats", optionalAuthenticateUser, getUserData)
router.get("/ranked", optionalAuthenticateUser, getLeaderboard)

export default router
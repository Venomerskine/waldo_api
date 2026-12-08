import express from "express"

import {getAllScenes} from "../controllers/gameController.js"
import { getSceneById, verifyGuess, startGame, getRemainingTargets   } from "../controllers/gameController.js";
// import { verifyGuess } from "../controllers/gameController.js";
// import { startGame } from "../controllers/gameController.js";
// import { getRemainingTargets } from "../controllers/gameController.js";
import { authenticateUser } from "../middleware/authMiddleware.js";


const router = express.Router();

router.get("/home", authenticateUser, getAllScenes)
router.get("/scenes/:sceneId", authenticateUser, getSceneById)
router.post("/scenes/:sceneId/verify-guess", authenticateUser, verifyGuess)
router.post("/scenes/:sceneId/startGame", authenticateUser, startGame)
router.get("/gameSession/:gameSessionId/remainingTargets", authenticateUser, getRemainingTargets)

export default router;
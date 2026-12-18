import express from "express"

import {getAllScenes} from "../controllers/gameController.js"
import { getSceneById, verifyGuess, startGame, getRemainingTargets, claimGuestSession  } from "../controllers/gameController.js";
// import { verifyGuess } from "../controllers/gameController.js";
// import { startGame } from "../controllers/gameController.js";
// import { getRemainingTargets } from "../controllers/gameController.js";
import { authenticateUser, optionalAuthenticateUser } from "../middleware/authMiddleware.js";


const router = express.Router();

router.get("/home",  optionalAuthenticateUser, getAllScenes)
router.get("/scenes/:sceneId", optionalAuthenticateUser, getSceneById)
router.post("/scenes/:sceneId/verify-guess", optionalAuthenticateUser,  verifyGuess)
router.post("/scenes/:sceneId/startGame", optionalAuthenticateUser, startGame)
router.get("/gameSession/:gameSessionId/remainingTargets", optionalAuthenticateUser, getRemainingTargets)
router.post("/claim", authenticateUser, claimGuestSession)

export default router;
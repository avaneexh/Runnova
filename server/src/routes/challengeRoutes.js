import express from "express";
import { getChallenges, joinChallenge } from "../controllers/challengeController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);
router.get("/", getChallenges);
router.post("/:id/join", joinChallenge);

export default router;


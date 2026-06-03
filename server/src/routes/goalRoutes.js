import express from "express";
import { createGoal, getGoals, updateGoal } from "../controllers/goalController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);
router.get("/", getGoals);
router.post("/", createGoal);
router.patch("/:id", updateGoal);

export default router;


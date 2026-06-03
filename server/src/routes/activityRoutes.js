import express from "express";
import {
  createActivity,
  deleteActivity,
  getActivities,
  getActivityStats,
  toggleLikeActivity,
  updateActivity
} from "../controllers/activityController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);
router.get("/", getActivities);
router.get("/stats", getActivityStats);
router.post("/", createActivity);
router.patch("/:id", updateActivity);
router.delete("/:id", deleteActivity);
router.post("/:id/like", toggleLikeActivity);

export default router;

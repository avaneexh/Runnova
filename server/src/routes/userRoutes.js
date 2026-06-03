import express from "express";
import { getDiscoverUsers, toggleFollowUser, updateProfile } from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);
router.get("/discover", getDiscoverUsers);
router.put("/profile", updateProfile);
router.post("/:id/follow", toggleFollowUser);

export default router;


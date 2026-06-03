import User from "../models/User.js";
import { serializeUser } from "../utils/serializers.js";

export const getDiscoverUsers = async (req, res, next) => {
  try {
    const users = await User.find({ _id: { $ne: req.user._id } }).sort({ createdAt: -1 }).limit(6);
    res.json(users.map((user) => serializeUser(user, req.user)));
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const fields = [
      "name",
      "city",
      "bio",
      "focus",
      "avatarColor",
      "weeklyGoalMinutes",
      "weeklyGoalDistanceKm",
      "weeklyGoalSessions",
      "preferredActivities"
    ];

    fields.forEach((field) => {
      if (field in req.body) {
        req.user[field] = req.body[field];
      }
    });

    if (req.body.preferredActivities && !Array.isArray(req.body.preferredActivities)) {
      req.user.preferredActivities = [String(req.body.preferredActivities)];
    }

    await req.user.save();
    res.json(serializeUser(req.user, req.user));
  } catch (error) {
    next(error);
  }
};

export const toggleFollowUser = async (req, res, next) => {
  try {
    const targetUser = await User.findById(req.params.id);

    if (!targetUser) {
      res.status(404);
      throw new Error("User not found.");
    }

    if (String(targetUser._id) === String(req.user._id)) {
      res.status(400);
      throw new Error("You cannot follow yourself.");
    }

    const isFollowing = req.user.following.some((entry) => String(entry) === String(targetUser._id));

    if (isFollowing) {
      req.user.following = req.user.following.filter((entry) => String(entry) !== String(targetUser._id));
      targetUser.followers = targetUser.followers.filter((entry) => String(entry) !== String(req.user._id));
    } else {
      req.user.following.push(targetUser._id);
      targetUser.followers.push(req.user._id);
    }

    await Promise.all([req.user.save(), targetUser.save()]);

    const io = req.app.get("io");
    io.emit("social:followed", {
      actorId: String(req.user._id),
      actorName: req.user.name,
      targetUserId: String(targetUser._id),
      action: isFollowing ? "unfollowed" : "followed"
    });

    res.json({
      action: isFollowing ? "unfollowed" : "followed",
      currentUser: serializeUser(req.user, req.user),
      targetUser: serializeUser(targetUser, req.user)
    });
  } catch (error) {
    next(error);
  }
};


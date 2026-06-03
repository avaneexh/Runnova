import Activity from "../models/Activity.js";
import User from "../models/User.js";
import {
  calculateAveragePace,
  calculateAverageSpeedKph,
  calculateDistanceKm,
  calculateDurationMinutes,
  calculateElevationGainM,
  estimateCaloriesBurned,
  getDateKey,
  summarizeActivities
} from "../utils/fitness.js";
import { serializeActivity } from "../utils/serializers.js";

const isNonNegativeNumber = (value) => typeof value === "number" && !Number.isNaN(value) && value >= 0;

const resolveActivityPayload = (payload, currentActivity = null) => {
  const title = payload.title ?? currentActivity?.title;
  const type = payload.type ?? currentActivity?.type;
  const status = payload.status ?? currentActivity?.status ?? "completed";
  const startedAt = payload.startedAt ?? currentActivity?.startedAt;

  if (!title || !type || !startedAt) {
    throw new Error("title, type, and startedAt are required.");
  }

  const route = Array.isArray(payload.route) ? payload.route : currentActivity?.route || [];
  const intensity = payload.intensity ?? currentActivity?.intensity ?? "moderate";
  const source = payload.source ?? currentActivity?.source ?? "manual";
  const visibility = payload.visibility ?? currentActivity?.visibility ?? "public";
  const manualEntry =
    typeof payload.manualEntry === "boolean" ? payload.manualEntry : currentActivity?.manualEntry ?? source !== "live";
  const caption =
    typeof payload.caption === "string"
      ? payload.caption
      : typeof payload.notes === "string"
        ? payload.notes
        : currentActivity?.notes || "";

  const endedAtCandidate = payload.endedAt ?? currentActivity?.endedAt ?? null;
  const endedAt = status === "completed" ? endedAtCandidate : null;

  let durationMinutes;
  if (status === "planned") {
    durationMinutes = 0;
  } else if (isNonNegativeNumber(payload.durationMinutes)) {
    durationMinutes = payload.durationMinutes;
  } else if (
    endedAt &&
    startedAt &&
    (payload.startedAt !== undefined || payload.endedAt !== undefined || !currentActivity)
  ) {
    durationMinutes = calculateDurationMinutes(startedAt, endedAt);
  } else {
    durationMinutes = currentActivity?.durationMinutes ?? 0;
  }

  if (status === "completed" && durationMinutes <= 0) {
    throw new Error("Completed activities require a duration greater than zero.");
  }

  const distanceKm = isNonNegativeNumber(payload.distanceKm)
    ? payload.distanceKm
    : Array.isArray(payload.route)
      ? calculateDistanceKm(route)
      : currentActivity?.distanceKm ?? calculateDistanceKm(route);

  const elevationGainM = isNonNegativeNumber(payload.elevationGainM)
    ? payload.elevationGainM
    : Array.isArray(payload.route)
      ? calculateElevationGainM(route)
      : currentActivity?.elevationGainM ?? calculateElevationGainM(route);

  let caloriesBurned;
  if (status !== "completed") {
    caloriesBurned = 0;
  } else if (isNonNegativeNumber(payload.caloriesBurned)) {
    caloriesBurned = payload.caloriesBurned;
  } else {
    caloriesBurned =
      currentActivity?.caloriesBurned ??
      estimateCaloriesBurned({
        type,
        durationMinutes,
        intensity
      });
  }

  return {
    title,
    type,
    status,
    startedAt,
    endedAt,
    dateKey: payload.dateKey || currentActivity?.dateKey || getDateKey(startedAt),
    durationMinutes: status === "planned" ? 0 : durationMinutes,
    distanceKm,
    elevationGainM,
    caloriesBurned,
    avgPace: status === "completed" ? calculateAveragePace(distanceKm, durationMinutes) : null,
    avgSpeedKph: status === "completed" ? calculateAverageSpeedKph(distanceKm, durationMinutes) : 0,
    route,
    intensity,
    notes: caption,
    visibility,
    source,
    manualEntry
  };
};

const getOwnedActivity = async (req, res) => {
  const activity = await Activity.findOne({
    _id: req.params.id,
    user: req.user._id
  });

  if (!activity) {
    res.status(404);
    throw new Error("Activity not found.");
  }

  return activity;
};

export const getActivities = async (req, res, next) => {
  try {
    const filter = {
      user: req.user._id
    };

    if (req.query.type && req.query.type !== "all") {
      filter.type = req.query.type;
    }

    if (req.query.status && req.query.status !== "all") {
      filter.status = req.query.status;
    }

    const activities = await Activity.find(filter).sort({ startedAt: -1, createdAt: -1 }).populate("user");
    res.json(activities.map((activity) => serializeActivity(activity, req.user)));
  } catch (error) {
    next(error);
  }
};

export const createActivity = async (req, res, next) => {
  try {
    let resolvedPayload;
    try {
      resolvedPayload = resolveActivityPayload(req.body);
    } catch (validationError) {
      res.status(400);
      throw validationError;
    }

    let activity = await Activity.create({
      user: req.user._id,
      ...resolvedPayload,
      likes: []
    });

    activity = await activity.populate("user");

    const io = req.app.get("io");
    io.emit("activity:created", {
      actorId: String(req.user._id),
      actorName: req.user.name,
      activity: serializeActivity(activity, req.user)
    });

    res.status(201).json(serializeActivity(activity, req.user));
  } catch (error) {
    next(error);
  }
};

export const updateActivity = async (req, res, next) => {
  try {
    const activity = await getOwnedActivity(req, res);

    let resolvedPayload;
    try {
      resolvedPayload = resolveActivityPayload(req.body, activity);
    } catch (validationError) {
      res.status(400);
      throw validationError;
    }

    Object.assign(activity, resolvedPayload);
    await activity.save();
    await activity.populate("user");

    const io = req.app.get("io");
    io.emit("activity:updated", {
      actorId: String(req.user._id),
      actorName: req.user.name,
      activity: serializeActivity(activity, req.user)
    });

    res.json(serializeActivity(activity, req.user));
  } catch (error) {
    next(error);
  }
};

export const deleteActivity = async (req, res, next) => {
  try {
    const activity = await getOwnedActivity(req, res);
    const activityId = String(activity._id);

    await activity.deleteOne();

    const io = req.app.get("io");
    io.emit("activity:deleted", {
      actorId: String(req.user._id),
      actorName: req.user.name,
      activityId
    });

    res.json({ id: activityId });
  } catch (error) {
    next(error);
  }
};

export const toggleLikeActivity = async (req, res, next) => {
  try {
    const activity = await Activity.findById(req.params.id).populate("user");

    if (!activity) {
      res.status(404);
      throw new Error("Activity not found.");
    }

    const hasLiked = activity.likes.some((entry) => String(entry) === String(req.user._id));

    if (hasLiked) {
      activity.likes = activity.likes.filter((entry) => String(entry) !== String(req.user._id));
    } else {
      activity.likes.push(req.user._id);
    }

    await activity.save();

    const io = req.app.get("io");
    io.emit("activity:liked", {
      actorId: String(req.user._id),
      actorName: req.user.name,
      activityId: String(activity._id),
      ownerId: String(activity.user?._id || activity.user),
      likeCount: activity.likes.length,
      action: hasLiked ? "unliked" : "liked"
    });

    res.json(serializeActivity(activity, req.user));
  } catch (error) {
    next(error);
  }
};

export const getActivityStats = async (req, res, next) => {
  try {
    const [activities, user] = await Promise.all([
      Activity.find({ user: req.user._id }).sort({ startedAt: -1 }),
      User.findById(req.user._id)
    ]);

    res.json(summarizeActivities(activities, user));
  } catch (error) {
    next(error);
  }
};

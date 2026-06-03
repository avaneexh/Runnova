import Activity from "../models/Activity.js";
import Challenge from "../models/Challenge.js";
import User from "../models/User.js";
import { buildLeaderboard, calculateMetricProgress } from "../utils/fitness.js";

const serializeChallenge = (challenge, viewer, myActivities, allActivities, allUsers) => {
  const joined = challenge.participants.some((entry) => String(entry) === String(viewer._id));
  const currentValue = calculateMetricProgress({
    activities: myActivities,
    metricType: challenge.metricType,
    activityType: challenge.activityType,
    startDate: challenge.startDate,
    endDate: challenge.endDate
  });
  const percentage = Math.min(100, Math.round((currentValue / challenge.targetValue) * 100));
  const participantUsers = allUsers.filter((user) =>
    challenge.participants.some((participantId) => String(participantId) === String(user._id))
  );
  const leaders = buildLeaderboard(participantUsers, allActivities, {
    startDate: challenge.startDate,
    endDate: challenge.endDate
  }).slice(0, 3);

  return {
    id: String(challenge._id),
    title: challenge.title,
    description: challenge.description,
    metricType: challenge.metricType,
    activityType: challenge.activityType,
    targetValue: challenge.targetValue,
    unit: challenge.unit,
    badge: challenge.badge,
    participantCount: challenge.participants.length,
    joined,
    currentValue,
    percentage,
    startDate: challenge.startDate,
    endDate: challenge.endDate,
    leaders
  };
};

export const getChallenges = async (req, res, next) => {
  try {
    const [challenges, activities, users] = await Promise.all([
      Challenge.find({}).sort({ startDate: 1 }),
      Activity.find({ status: "completed" }).sort({ startedAt: -1 }),
      User.find({})
    ]);

    const myActivities = activities.filter((activity) => String(activity.user) === String(req.user._id));

    res.json(challenges.map((challenge) => serializeChallenge(challenge, req.user, myActivities, activities, users)));
  } catch (error) {
    next(error);
  }
};

export const joinChallenge = async (req, res, next) => {
  try {
    const challenge = await Challenge.findById(req.params.id);

    if (!challenge) {
      res.status(404);
      throw new Error("Challenge not found.");
    }

    const alreadyJoined = challenge.participants.some((entry) => String(entry) === String(req.user._id));

    if (!alreadyJoined) {
      challenge.participants.push(req.user._id);
      await challenge.save();
    }

    const io = req.app.get("io");
    io.emit("challenge:joined", {
      actorId: String(req.user._id),
      actorName: req.user.name,
      challengeId: String(challenge._id),
      challengeTitle: challenge.title
    });

    const [allActivities, users] = await Promise.all([Activity.find({ status: "completed" }), User.find({})]);
    const myActivities = allActivities.filter((activity) => String(activity.user) === String(req.user._id));

    res.json(serializeChallenge(challenge, req.user, myActivities, allActivities, users));
  } catch (error) {
    next(error);
  }
};

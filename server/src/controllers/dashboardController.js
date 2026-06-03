import Activity from "../models/Activity.js";
import Challenge from "../models/Challenge.js";
import Goal from "../models/Goal.js";
import User from "../models/User.js";
import { buildLeaderboard, calculateMetricProgress, summarizeActivities } from "../utils/fitness.js";
import { serializeActivity, serializeGoal, serializeUser } from "../utils/serializers.js";

const getGoalRange = (period) => {
  const now = new Date();
  const startDate = new Date(now);

  if (period === "monthly") {
    startDate.setDate(1);
  } else {
    const day = startDate.getDay();
    const diffToMonday = (day + 6) % 7;
    startDate.setDate(startDate.getDate() - diffToMonday);
  }

  startDate.setHours(0, 0, 0, 0);
  return { startDate, endDate: now };
};

export const getDashboard = async (req, res, next) => {
  try {
    const viewer = await User.findById(req.user._id);
    const followingIds = viewer.following || [];

    const communityFeedQuery = followingIds.length
      ? {
          $or: [
            { user: viewer._id, visibility: { $ne: "private" } },
            {
              user: {
                $in: followingIds
              },
              visibility: {
                $in: ["public", "followers"]
              }
            }
          ]
        }
      : {
          $or: [{ user: viewer._id, visibility: { $ne: "private" } }, { visibility: "public" }]
        };

    const homeFeedQuery = {
      $or: [
        { user: viewer._id, visibility: { $ne: "private" } },
        { visibility: "public" },
        {
          visibility: "followers",
          user: {
            $in: followingIds
          }
        }
      ]
    };

    const [myActivities, homeFeed, communityFeed, goals, challenges, allUsers, leaderboardActivities, discoverUsers] = await Promise.all([
      Activity.find({ user: viewer._id }).sort({ startedAt: -1 }).populate("user"),
      Activity.find(homeFeedQuery).sort({ startedAt: -1 }).limit(18).populate("user"),
      Activity.find(communityFeedQuery).sort({ startedAt: -1 }).limit(10).populate("user"),
      Goal.find({ user: viewer._id }).sort({ createdAt: -1 }),
      Challenge.find({}).sort({ startDate: 1 }),
      User.find({}).sort({ createdAt: 1 }),
      Activity.find({ status: "completed" }).sort({ startedAt: -1 }),
      User.find({ _id: { $ne: viewer._id } }).sort({ createdAt: -1 }).limit(6)
    ]);

    const analytics = summarizeActivities(myActivities, viewer);
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const goalCards = goals.map((goal) => {
      const range = getGoalRange(goal.period);
      const currentValue = calculateMetricProgress({
        activities: myActivities,
        metricType: goal.metricType,
        activityType: goal.activityType,
        startDate: range.startDate,
        endDate: range.endDate
      });

      return serializeGoal(goal, currentValue);
    });

    const challengeCards = challenges.map((challenge) => {
      const currentValue = calculateMetricProgress({
        activities: myActivities,
        metricType: challenge.metricType,
        activityType: challenge.activityType,
        startDate: challenge.startDate,
        endDate: challenge.endDate
      });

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
        joined: challenge.participants.some((entry) => String(entry) === String(viewer._id)),
        currentValue,
        percentage: Math.min(100, Math.round((currentValue / challenge.targetValue) * 100)),
        startDate: challenge.startDate,
        endDate: challenge.endDate
      };
    });

    const leaderboard = buildLeaderboard(allUsers, leaderboardActivities, {
      startDate: monthStart,
      endDate: new Date()
    }).slice(0, 8);

    res.json({
      viewer: serializeUser(viewer, viewer),
      analytics,
      homeFeed: homeFeed.map((activity) => serializeActivity(activity, viewer)),
      recentActivities: myActivities.slice(0, 8).map((activity) => serializeActivity(activity, viewer)),
      communityFeed: communityFeed.map((activity) => serializeActivity(activity, viewer)),
      goals: goalCards,
      challenges: challengeCards,
      leaderboard,
      discoverUsers: discoverUsers.map((user) => serializeUser(user, viewer))
    });
  } catch (error) {
    next(error);
  }
};

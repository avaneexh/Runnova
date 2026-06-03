import Goal from "../models/Goal.js";
import Activity from "../models/Activity.js";
import { calculateMetricProgress } from "../utils/fitness.js";
import { serializeGoal } from "../utils/serializers.js";

const getGoalRange = (period) => {
  const now = new Date();
  const startDate = new Date(now);

  if (period === "monthly") {
    startDate.setDate(1);
    startDate.setHours(0, 0, 0, 0);
    return { startDate, endDate: now };
  }

  const day = startDate.getDay();
  const diffToMonday = (day + 6) % 7;
  startDate.setDate(startDate.getDate() - diffToMonday);
  startDate.setHours(0, 0, 0, 0);

  return { startDate, endDate: now };
};

export const getGoals = async (req, res, next) => {
  try {
    const [goals, activities] = await Promise.all([
      Goal.find({ user: req.user._id }).sort({ createdAt: -1 }),
      Activity.find({ user: req.user._id }).sort({ startedAt: -1 })
    ]);

    res.json(
      goals.map((goal) => {
        const range = getGoalRange(goal.period);
        const currentValue = calculateMetricProgress({
          activities,
          metricType: goal.metricType,
          activityType: goal.activityType,
          startDate: range.startDate,
          endDate: range.endDate
        });

        return serializeGoal(goal, currentValue);
      })
    );
  } catch (error) {
    next(error);
  }
};

export const createGoal = async (req, res, next) => {
  try {
    const { title, metricType, activityType, period, targetValue, unit } = req.body;

    if (!title || !metricType || !targetValue || !unit) {
      res.status(400);
      throw new Error("title, metricType, targetValue, and unit are required.");
    }

    const goal = await Goal.create({
      user: req.user._id,
      title,
      metricType,
      activityType: activityType || "all",
      period: period || "weekly",
      targetValue,
      unit
    });

    res.status(201).json(serializeGoal(goal, 0));
  } catch (error) {
    next(error);
  }
};

export const updateGoal = async (req, res, next) => {
  try {
    const goal = await Goal.findOne({ _id: req.params.id, user: req.user._id });

    if (!goal) {
      res.status(404);
      throw new Error("Goal not found.");
    }

    ["title", "metricType", "activityType", "period", "targetValue", "unit", "active"].forEach((field) => {
      if (field in req.body) {
        goal[field] = req.body[field];
      }
    });

    await goal.save();
    res.json(serializeGoal(goal, 0));
  } catch (error) {
    next(error);
  }
};


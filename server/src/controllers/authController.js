import User from "../models/User.js";
import { serializeUser } from "../utils/serializers.js";
import { generateToken } from "../utils/token.js";

export const registerUser = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      city,
      preferredActivities,
      weeklyGoalMinutes,
      weeklyGoalDistanceKm,
      weeklyGoalSessions
    } = req.body;

    if (!name || !email || !password) {
      res.status(400);
      throw new Error("name, email, and password are required.");
    }

    if (password.length < 8) {
      res.status(400);
      throw new Error("Password must be at least 8 characters long.");
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });

    if (existingUser) {
      res.status(409);
      throw new Error("An account with that email already exists.");
    }

    const user = await User.create({
      name,
      email,
      password,
      city: city || "Anywhere",
      preferredActivities: Array.isArray(preferredActivities) && preferredActivities.length ? preferredActivities : ["run", "ride"],
      weeklyGoalMinutes: Number(weeklyGoalMinutes) || 240,
      weeklyGoalDistanceKm: Number(weeklyGoalDistanceKm) || 25,
      weeklyGoalSessions: Number(weeklyGoalSessions) || 4
    });

    res.status(201).json({
      token: generateToken(user._id),
      user: serializeUser(user, user)
    });
  } catch (error) {
    next(error);
  }
};

export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400);
      throw new Error("email and password are required.");
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");

    if (!user || !(await user.matchPassword(password))) {
      res.status(401);
      throw new Error("Invalid email or password.");
    }

    res.json({
      token: generateToken(user._id),
      user: serializeUser(user, user)
    });
  } catch (error) {
    next(error);
  }
};

export const getCurrentUser = async (req, res) => {
  res.json(serializeUser(req.user, req.user));
};


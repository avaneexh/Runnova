import dotenv from "dotenv";
import { connectDB } from "../config/db.js";
import Activity from "../models/Activity.js";
import Challenge from "../models/Challenge.js";
import Goal from "../models/Goal.js";
import User from "../models/User.js";
import {
  calculateAveragePace,
  calculateAverageSpeedKph,
  estimateCaloriesBurned,
  getDateKey
} from "../utils/fitness.js";

dotenv.config();

const createIsoDate = (daysAgo, hour, minute = 0) => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - daysAgo);
  date.setUTCHours(hour, minute, 0, 0);
  return date.toISOString();
};

const createRoute = (originLat, originLng, offsets) =>
  offsets.map((offset, index) => ({
    lat: Number((originLat + offset[0]).toFixed(6)),
    lng: Number((originLng + offset[1]).toFixed(6)),
    altitude: 890 + index * 6,
    accuracy: 4 + index,
    timestamp: new Date(Date.now() + index * 45000).toISOString()
  }));

const buildActivity = ({ user, title, type, status = "completed", startedAt, durationMinutes, distanceKm, elevationGainM, intensity, notes, route, visibility = "public", likes = [] }) => {
  const endedAt = status === "completed" ? new Date(new Date(startedAt).getTime() + durationMinutes * 60 * 1000).toISOString() : null;

  return {
    user,
    title,
    type,
    status,
    startedAt,
    endedAt,
    dateKey: getDateKey(startedAt),
    durationMinutes: status === "planned" ? 0 : durationMinutes,
    distanceKm: status === "planned" ? 0 : distanceKm,
    elevationGainM: status === "planned" ? 0 : elevationGainM,
    caloriesBurned:
      status === "completed"
        ? estimateCaloriesBurned({
            type,
            durationMinutes,
            intensity
          })
        : 0,
    avgPace: status === "completed" ? calculateAveragePace(distanceKm, durationMinutes) : null,
    avgSpeedKph: status === "completed" ? calculateAverageSpeedKph(distanceKm, durationMinutes) : 0,
    route: route || [],
    notes,
    intensity,
    visibility,
    source: "manual",
    manualEntry: true,
    likes
  };
};

const seed = async () => {
  try {
    await connectDB();

    await Promise.all([Activity.deleteMany({}), Goal.deleteMany({}), Challenge.deleteMany({}), User.deleteMany({})]);

    const [mia, arjun, sara] = await User.create([
      {
        name: "Mia Reyes",
        email: "mia@runnova.app",
        password: "DemoPass123!",
        city: "Bengaluru",
        bio: "Runner, climber, and data nerd chasing consistency.",
        focus: "Half-marathon endurance with balanced strength",
        avatarColor: "#f97316",
        preferredActivities: ["run", "strength", "ride"],
        weeklyGoalMinutes: 320,
        weeklyGoalDistanceKm: 38,
        weeklyGoalSessions: 5,
        achievements: ["First tracked session", "10K finisher", "7-day streak"]
      },
      {
        name: "Arjun Patel",
        email: "arjun@runnova.app",
        password: "DemoPass123!",
        city: "Mumbai",
        bio: "Cycling early, lifting late, always chasing better splits.",
        focus: "Cycling power and aerobic base",
        avatarColor: "#14b8a6",
        preferredActivities: ["ride", "workout"],
        weeklyGoalMinutes: 360,
        weeklyGoalDistanceKm: 90,
        weeklyGoalSessions: 4,
        achievements: ["Century prep", "Power rider"]
      },
      {
        name: "Sara Coleman",
        email: "sara@runnova.app",
        password: "DemoPass123!",
        city: "Hyderabad",
        bio: "Trail miles, active recovery, and big weekend adventures.",
        focus: "Trail running and hiking stamina",
        avatarColor: "#6366f1",
        preferredActivities: ["hike", "run", "walk"],
        weeklyGoalMinutes: 280,
        weeklyGoalDistanceKm: 30,
        weeklyGoalSessions: 5,
        achievements: ["Summit seeker", "Community motivator"]
      }
    ]);

    mia.following = [arjun._id, sara._id];
    arjun.following = [mia._id];
    sara.following = [mia._id];
    mia.followers = [arjun._id, sara._id];
    arjun.followers = [mia._id];
    sara.followers = [mia._id];
    await Promise.all([mia.save(), arjun.save(), sara.save()]);

    const activities = [
      buildActivity({
        user: mia._id,
        title: "Tempo Riverfront Run",
        type: "run",
        startedAt: createIsoDate(0, 5, 40),
        durationMinutes: 52,
        distanceKm: 9.8,
        elevationGainM: 58,
        intensity: "high",
        notes: "Comfortably hard with a faster closing kilometer.",
        route: createRoute(12.9716, 77.5946, [
          [0, 0],
          [0.0018, 0.0012],
          [0.0032, 0.0028],
          [0.0045, 0.0035],
          [0.0059, 0.0042]
        ]),
        likes: [arjun._id, sara._id]
      }),
      buildActivity({
        user: mia._id,
        title: "Mobility + Core Reset",
        type: "mobility",
        startedAt: createIsoDate(2, 18, 10),
        durationMinutes: 35,
        distanceKm: 0,
        elevationGainM: 0,
        intensity: "low",
        notes: "Recovery session after back-to-back quality days.",
        visibility: "followers",
        likes: [sara._id]
      }),
      buildActivity({
        user: mia._id,
        title: "Saturday Long Run Plan",
        type: "run",
        status: "planned",
        startedAt: createIsoDate(-1, 6, 0),
        durationMinutes: 0,
        distanceKm: 0,
        elevationGainM: 0,
        intensity: "moderate",
        notes: "Plan: easy 16 km with steady finish."
      }),
      buildActivity({
        user: arjun._id,
        title: "Harbor Loop Ride",
        type: "ride",
        startedAt: createIsoDate(1, 6, 15),
        durationMinutes: 94,
        distanceKm: 37.4,
        elevationGainM: 210,
        intensity: "moderate",
        notes: "Steady zone 2 ride with two short climbs.",
        route: createRoute(19.076, 72.8777, [
          [0, 0],
          [0.0022, 0.0014],
          [0.004, 0.0032],
          [0.0066, 0.0046],
          [0.009, 0.0064]
        ]),
        likes: [mia._id]
      }),
      buildActivity({
        user: arjun._id,
        title: "Gym Power Session",
        type: "workout",
        startedAt: createIsoDate(3, 18, 30),
        durationMinutes: 50,
        distanceKm: 0,
        elevationGainM: 0,
        intensity: "high",
        notes: "Squats, hinge, row, and push press ladder."
      }),
      buildActivity({
        user: sara._id,
        title: "Granite Trail Hike",
        type: "hike",
        startedAt: createIsoDate(2, 7, 0),
        durationMinutes: 118,
        distanceKm: 11.6,
        elevationGainM: 462,
        intensity: "moderate",
        notes: "Rocky technical sections, felt smooth on the climbs.",
        route: createRoute(17.385, 78.4867, [
          [0, 0],
          [0.0015, 0.001],
          [0.0033, 0.0021],
          [0.0052, 0.0036],
          [0.0074, 0.005]
        ]),
        likes: [mia._id, arjun._id]
      }),
      buildActivity({
        user: sara._id,
        title: "Sunset Recovery Walk",
        type: "walk",
        startedAt: createIsoDate(0, 17, 45),
        durationMinutes: 41,
        distanceKm: 3.9,
        elevationGainM: 32,
        intensity: "low",
        notes: "Easy shakeout with a podcast."
      })
    ];

    await Activity.insertMany(activities);

    await Goal.insertMany([
      {
        user: mia._id,
        title: "Weekly run distance",
        metricType: "distance",
        activityType: "run",
        period: "weekly",
        targetValue: 32,
        unit: "km"
      },
      {
        user: mia._id,
        title: "Weekly active minutes",
        metricType: "duration",
        activityType: "all",
        period: "weekly",
        targetValue: 300,
        unit: "min"
      },
      {
        user: mia._id,
        title: "Monthly session consistency",
        metricType: "sessions",
        activityType: "all",
        period: "monthly",
        targetValue: 18,
        unit: "sessions"
      }
    ]);

    await Challenge.insertMany([
      {
        title: "April Climb Collective",
        description: "Stack elevation across runs, rides, and hikes to reach a shared climbing goal.",
        metricType: "distance",
        activityType: "all",
        targetValue: 60,
        unit: "km",
        badge: "Mountain charge",
        startDate: createIsoDate(21, 0, 0),
        endDate: createIsoDate(-9, 23, 59),
        participants: [mia._id, arjun._id, sara._id]
      },
      {
        title: "Three Ride Rhythm",
        description: "Complete three cycling sessions this month and keep the cadence rolling.",
        metricType: "sessions",
        activityType: "ride",
        targetValue: 3,
        unit: "rides",
        badge: "Cadence keeper",
        startDate: createIsoDate(21, 0, 0),
        endDate: createIsoDate(-9, 23, 59),
        participants: [mia._id, arjun._id]
      }
    ]);

    console.log("Seed data inserted");
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seed();

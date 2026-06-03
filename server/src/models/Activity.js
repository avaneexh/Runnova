import mongoose from "mongoose";

const routePointSchema = new mongoose.Schema(
  {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    altitude: { type: Number, default: null },
    accuracy: { type: Number, default: null },
    timestamp: { type: Date, default: Date.now }
  },
  { _id: false }
);

const activitySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    type: {
      type: String,
      required: true,
      enum: ["run", "ride", "walk", "hike", "strength", "workout", "yoga", "swim", "mobility"]
    },
    status: {
      type: String,
      enum: ["planned", "ongoing", "completed"],
      default: "completed"
    },
    startedAt: {
      type: Date,
      required: true
    },
    endedAt: {
      type: Date,
      default: null
    },
    dateKey: {
      type: String,
      required: true
    },
    durationMinutes: {
      type: Number,
      required: true,
      min: 0
    },
    distanceKm: {
      type: Number,
      default: 0,
      min: 0
    },
    elevationGainM: {
      type: Number,
      default: 0,
      min: 0
    },
    caloriesBurned: {
      type: Number,
      default: 0,
      min: 0
    },
    avgPace: {
      type: Number,
      default: null,
      min: 0
    },
    avgSpeedKph: {
      type: Number,
      default: 0,
      min: 0
    },
    route: {
      type: [routePointSchema],
      default: []
    },
    intensity: {
      type: String,
      enum: ["low", "moderate", "high"],
      default: "moderate"
    },
    visibility: {
      type: String,
      enum: ["public", "followers", "private"],
      default: "public"
    },
    notes: {
      type: String,
      trim: true,
      default: ""
    },
    source: {
      type: String,
      enum: ["manual", "live"],
      default: "manual"
    },
    manualEntry: {
      type: Boolean,
      default: true
    },
    likes: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User"
        }
      ],
      default: []
    }
  },
  {
    timestamps: true
  }
);

const Activity = mongoose.model("Activity", activitySchema);

export default Activity;

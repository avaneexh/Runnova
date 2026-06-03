import mongoose from "mongoose";

const goalSchema = new mongoose.Schema(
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
    metricType: {
      type: String,
      enum: ["distance", "duration", "sessions", "calories", "streak"],
      required: true
    },
    activityType: {
      type: String,
      enum: ["all", "run", "ride", "walk", "hike", "strength", "workout", "yoga", "swim", "mobility"],
      default: "all"
    },
    period: {
      type: String,
      enum: ["weekly", "monthly"],
      default: "weekly"
    },
    targetValue: {
      type: Number,
      required: true,
      min: 1
    },
    unit: {
      type: String,
      required: true
    },
    active: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

const Goal = mongoose.model("Goal", goalSchema);

export default Goal;


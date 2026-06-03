import mongoose from "mongoose";

const challengeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true,
      trim: true
    },
    metricType: {
      type: String,
      enum: ["distance", "duration", "sessions"],
      required: true
    },
    activityType: {
      type: String,
      enum: ["all", "run", "ride", "walk", "hike"],
      default: "all"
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
    badge: {
      type: String,
      default: "Momentum badge"
    },
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    },
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
    ]
  },
  {
    timestamps: true
  }
);

const Challenge = mongoose.model("Challenge", challengeSchema);

export default Challenge;

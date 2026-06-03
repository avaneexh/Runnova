import bcrypt from "bcryptjs";
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false
    },
    city: {
      type: String,
      trim: true,
      default: "Anywhere"
    },
    bio: {
      type: String,
      trim: true,
      default: "Building stronger habits one session at a time."
    },
    focus: {
      type: String,
      trim: true,
      default: "Balanced running, cycling, and all-round fitness"
    },
    avatarColor: {
      type: String,
      default: "#f97316"
    },
    preferredActivities: {
      type: [String],
      default: ["run", "ride"]
    },
    weeklyGoalMinutes: {
      type: Number,
      default: 240
    },
    weeklyGoalDistanceKm: {
      type: Number,
      default: 25
    },
    weeklyGoalSessions: {
      type: Number,
      default: 4
    },
    achievements: {
      type: [String],
      default: ["First tracked session", "Consistency starter"]
    },
    followers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      }
    ],
    following: [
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

userSchema.pre("save", async function savePassword(next) {
  if (!this.isModified("password")) {
    next();
    return;
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function matchPassword(enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model("User", userSchema);

export default User;

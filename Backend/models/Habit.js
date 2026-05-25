import mongoose from 'mongoose';

const CATEGORIES = [
  "Health",
  "Fitness",
  "Learning",
  "Mindfulness",
  "Productivity",
  "Socials",
  "Finance",
  "Creative",
  "Others"
];

const habitSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    name: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      default: "",
      trim: true
    },
     category: {
      type: String,
      enum: CATEGORIES,
      default: "Others"
    },

    frequency: {
      type: String,
      enum: ["Daily", "Weekly"],
      default: "Daily"
    },

    targetDays: {
      type: Number,
      default: 7,
      min: 1,
      max: 7
    },
     color: {
      type: String,
      default: "#6366f1"
    },

    icon: {
      type: String,
      default: "fa-solid fa-star"
    },

    isArchived: {
      type: Boolean,
      default: false
    },

    order: {
      type: Number,
      default: 0
    }
  },
   {
    timestamps: true
  }
);

export const HABIT_CATEGORIES = CATEGORIES;

export default mongoose.model("Habit", habitSchema);
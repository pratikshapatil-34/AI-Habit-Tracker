import HabitLog from "../models/HabitLog.js";
import Habit from "../models/Habit.js";
import { TodayKey, last90Days, lastNDays, calcStreak } from "../utils/dateHelpers.js";

export const markComplete = async (req, res) => {
    try {
        const { habitid, date } = req.body;
        if (!habitid) return res.status(400).json({ message: "Habit ID is required" });
        const completedDate = date || TodayKey();
        const log = await HabitLog.create({ userId: req.user._id, habitId: habitid, completedDate });
        res.status(201).json(log);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server Error" });
    }
};

export const unmarkedComplete = async (req, res) => {
    try {
        const { habitid, date } = req.body;
        const completedDate = date || TodayKey();
        await HabitLog.findOneAndDelete({ userId: req.user._id, habitId: habitid, completedDate });
        res.json({ message: "Marked as incomplete" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

export const getToday = async (req, res) => {
    try {
        const logs = await HabitLog.find({ userId: req.user._id, completedDate: TodayKey() });
        res.json(logs);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

export const getRange = async (req, res) => {
    try {
        const { start, end } = req.query;
        const logs = await HabitLog.find({ userId: req.user._id, completedDate: { $gte: new Date(start), $lte: new Date(end) } });
        res.json(logs);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

export const getHeatmap = async (req, res) => {
    try {
        const days = last90Days();
        const start = days[0].date || days[0];
        const end = days[days.length - 1].date || days[days.length - 1];
        const logs = await HabitLog.find({ userId: req.user._id, completedDate: { $gte: start, $lte: end } });
        const counts = {};
        for (const d of days) {
            const key = d.date || d;
            counts[key] = 0;
        }
        for (const l of logs) {
            const k = l.completedDate.toISOString().split("T")[0];
            counts[k] = (counts[k] || 1);
        }
        const data = days.map((d) => {
            const key = d.date || d;
            return { date: key, count: counts[key] || 0 };
        });
        res.json(data);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

export const getHabitStats = async (req, res) => {
    try {
        const { habitId } = req.params;
        const habit = await Habit.findOne({ _id: habitId, userId: req.user._id });
        if (!habit) return res.status(404).json({ message: "Habit not found" });
        const logs = await HabitLog.find({ userId: req.user._id, habitId }).sort({ completedDate: -1 });
        const dateKeys = logs.map((l) => l.completedDate);
        const { current, longest } = calcStreak(dateKeys);
        const createdKey = habit.createdAt.toISOString().split("T")[0];
        const today = TodayKey();
        const start = new Date(today);
        const totalDays = Math.max(1, Math.floor((start - new Date(createdKey)) / (1000 * 60 * 60 * 24)) + 1);
        const completionRate = ((logs.length / totalDays) * 100).toFixed(2);
        const monthly = {};
        for (const log of logs) {
            const month = log.completedDate.toISOString().slice(0, 7);
            monthly[month] = (monthly[month] || 0) + 1;
        }
        res.json({ habit, totalCompletions: logs.length, currentStreak: current, longestStreak: longest, completionRate, monthly });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

export const getAllStats = async (req, res) => {
    try {
        const habits = await Habit.find({ userId: req.user._id, isArchived: false });
        const days = lastNDays(30);
        const start = days[0];
        const end = days[days.length - 1];
        const logs = await HabitLog.find({ userId: req.user._id, completedDate: { $gte: start, $lte: end } });
        const perHabit = habits.map((h) => {
            const hlogs = logs.filter((l) => String(l.habitId) === String(h._id));
            const keys = hlogs.map((l) => l.completedDate).sort().reverse();
            const { current, longest } = calcStreak(keys);
            return {
                habitId: h._id,
                name: h.name,
                icon: h.icon,
                color: h.color,
                category: h.category,
                completions30d: hlogs.length,
                currentStreak: current,
                longestStreak: longest,
            };
        });
        res.json({ perHabit, days });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};

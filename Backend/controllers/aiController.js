import Habit from "../models/Habit.js";
import HabitLog from "../models/HabitLog.js";
import AIInsight from "../models/AIInsights.js";
import { chatCompletion, SYSTEM_PROMPTS } from "../utils/aiService.js";
import { lastNDays, calcStreak, TodayKey } from "../utils/dateHelpers.js";


const buildWeeklyContext = async (userId) => {

const habits = await Habit.find({ userId, isArchived: false });

const days = lastNDays(7);

const logs = await HabitLog.find({

userId,

completedDate: { $gte: days[0], $lte: days[days.length - 1] }

});

const perHabit = habits.map((h) => {

const completed = logs.filter(

(l) => String(l.habitId) === String(h._id)

).length;

return {

name: h.name,

category: h.category,

frequency: h.frequency,

completedDays: completed,

targetDays: h.targetDays,

};

});

return { days, perHabit };
}
export const weeklyReport = async (req, res) => {
    try {
        const ctx = await buildWeeklyContext(req.user._id);
        if(!ctx.perHabit.length){
            return res.json({
                content :" You haven't completed any habits this week. Let's get started and build some momentum!"
            });
        }
const userMsg = `Here is my habit data for the past week:\n${
    ctx.perHabit.map((h) => `- ${h.name} (${h.category}, ${h.frequency}): completed ${h.completedDays} out of ${h.targetDays} days`).join("\n")}\n\nPlease provide a personalized report based on this data.`;
    const {content} = await chatCompletion({system: SYSTEM_PROMPTS.WEEKLY,user: userMsg,temperature: 0.8});

    await AIInsight.create({ userId: req.user._id, type: "Weekly", content, meta: { context: ctx } });
    res.json ({ content });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    };

}
export const suggestHabits = async (req, res) => {
    try {
        const { goals, productiveTime, pastSuggestions, struggles } = req.body;

        console.log(req.body);

        // Safe handling for arrays
        const formattedGoals = Array.isArray(goals)
            ? goals.join(", ")
            : goals || "No goals provided";

        const formattedPastSuggestions = Array.isArray(pastSuggestions)
            ? pastSuggestions.join(", ")
            : pastSuggestions || "No past suggestions";

          const userMsg = `
          My goals are: ${formattedGoals}.
         My most productive time of day is: ${productiveTime}.
         My struggles are: ${struggles}.
         Past suggestions: ${formattedPastSuggestions}.
`;

        const { content } = await chatCompletion({
            system: SYSTEM_PROMPTS.SUGGESTIONS,
            user: userMsg,
            temperature: 0.7,
        });

        let suggestions = [];

        try {
            const parsed = JSON.parse(
                content
                    .replace(/```json/g, "")
                    .replace(/```/g, "")
                    .trim()
            );

            suggestions = parsed.suggestions;
        } catch {
            suggestions = [];
        }

        // Fallback suggestions
        if (!suggestions.length) {
            suggestions = [
                {
                    name: "10 minutes morning walk",
                    description:
                        "A short walk in the morning to boost energy and mood.",
                    frequency: "daily",
                    category: "Fitness",
                    icon: "🚶",
                    reason:
                        "Walking is a great way to start the day and improve physical and mental health.",
                },
                {
                    name: "Read 5 pages of a book",
                    description:
                        "Dedicate time to reading and expanding your knowledge.",
                    frequency: "daily",
                    category: "Learning",
                    icon: "📚",
                    reason:
                        "Reading helps improve knowledge and vocabulary.",
                },
                {
                    name: "2 minutes mindful breathing",
                    description:
                        "Take a few moments to focus on your breath and center your mind.",
                    frequency: "daily",
                    category: "Mindfulness",
                    icon: "🧘",
                    reason:
                        "Mindful breathing helps reduce stress and improve focus.",
                },
            ];
        }

        await AIInsight.create({
            userId: req.user._id,
            type: "Suggestions",
            content: JSON.stringify(suggestions),
            meta: {
                goals,
                productiveTime,
                pastSuggestions,
                struggles,
            },
        });

        res.json({ suggestions });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: error.message,
        });
    }
};
   export const chatAnalysis = async (req, res) => {
    try {
        const { question } = req.body;
    
        const habits = await Habit.find({ userId: req.user._id, isArchived: false });
        const days =lastNDays(30);
        const logs = await HabitLog.find({ userId: req.user._id, completedDate: { $gte: days[0], $lte: days[days.length - 1] } });
        const context = habits.map((h) => {
            const hlogsFiltered = logs.filter((l) => String(l.habitId) === String(h._id));
            const hlogs = hlogsFiltered.length;
            const byDow = [0,0,0,0,0,0,0];
            for (const l of hlogsFiltered){
                const dow = new Date(l.completedDate).getDay();
                byDow[dow] = byDow[dow] + 1;
            }return `- ${h.name} (${h.category}, ${h.frequency}): completed ${hlogs} out of ${h.targetDays} days in the past month. Days of week distribution: Sun(${byDow[0]}), Mon(${byDow[1]}), Tue(${byDow[2]}), Wed(${byDow[3]}), Thu(${byDow[4]}), Fri(${byDow[5]}), Sat(${byDow[6]})`;
        }).join("\n");

        const userMsg = `Here is my habit data for the past month:\n${context}\n\nBased on this information, please answer my question: ${question}`;
        const { content } = await chatCompletion({system: SYSTEM_PROMPTS.CHAT,user: userMsg,temperature: 0.8});
        await AIInsight.create({ userId: req.user._id, type: "chat", content, meta: { question} } );
            res.json({ content });
    } catch (error) {   
        console.error(error);        res.status(500).json({ message: error.message });
    }};

export const morningMotivation = async (req, res) => {
    try{
        const habits = await Habit.find({ userId: req.user._id, isArchived: false });
        if(!habits.length){
            return res.json({
                content: "Good morning! Let's set some habits today to build a better you!"
            });
        }
    const days = lastNDays(30);
    const logs = await HabitLog.find({ userId: req.user._id, completedDate: { $gte: days[0], $lte: days[days.length - 1] } });
        const ctx = habits.map((h) => {
            const habitLogs = logs.filter((l) => String(l.habitId) === String(h._id));
            const dates = habitLogs
                .map((l) => l.completedDate)
                .sort((a, b) => new Date(b) - new Date(a));
            const {current } = calcStreak(dates);
            return `- ${h.name} (${h.category}, ${h.frequency}): current streak of ${current} days.`;
        }).join("\n");

    const today =todayKey();
    const todaylogs = await HabitLog.find({ userId: req.user._id, completedDate: today });
    const done = todaylogs.length;
    const total = habits.length;

    const userMsg = `Here is my habit data:\n${ctx}\n\nToday, I have completed ${done} out of ${total} habits. Please provide a motivational message to encourage me to complete my habits for the day.`;
    const content = await chatCompletion({system: SYSTEM_PROMPTS.MORNING,user: userMsg,temperature: 0.8});
    await AIInsight.create({ userId: req.user._id, type: "morning", content, meta: { todayStats: { done, total } } });
    res.json({ content });
    }catch (error) {
        console.error(error);
        res.status(500).json({ message: error.message });
    }
};
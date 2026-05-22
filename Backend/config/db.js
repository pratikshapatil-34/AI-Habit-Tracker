import mongoose from "mongoose";

export const connectDB = async () => {
    try {
        const uri = process.env.MONGO_URI || "mongodb+srv://pratikshappatil:bvQiWlXBjk32mtWI@aihabittracker.losmhwc.mongodb.net/?appName=AIHabitTracker";
        if (!uri) { throw new Error("MONGO_URI is not defined in environment variables"); }
        const conn = await mongoose.connect(uri);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};
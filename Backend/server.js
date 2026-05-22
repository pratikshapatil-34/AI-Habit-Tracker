import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import { notFound,errorHandler } from './middleware/errorHandler.js';
import habitRoutes from './routes/habits.js';
import authRoutes from './routes/auth.js';
import logRoutes from './routes/logs.js';
import aiRoutes from './routes/ai.js';
import { chatCompletion } from "./utils/openai.js";

dotenv.config();
const app = express();

const allowedOrigins = (process.env.CLIENT_URL || "")
.split(",")
.map(origin => origin.trim())
.filter(Boolean);

const corsOptions = {
    origin: (origin,callback) => {
    if(!origin)return callback(null,true);
    if(allowedOrigins.includes(origin)){
        return callback(null,true);
    }
    if(allowedOrigins.includes(origin)) return callback(null,true);
    return callback(new Error("Not allowed by CORS"));
    },
Credentials: true,
methods: "GET,POST,PUT,DELETE,OPTIONS",
allowedHeaders: "Content-Type,Authorization"
};

console.log(process.env.OPENAI_API_KEY || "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");
const enabled = !!process.env.OPENAI_API_KEY;
console.log("OpenAI API Key enabled:", enabled);
console.log(await chatCompletion({
   system: "You are helpful",
   user: "Say hello"
}));
app.use(cors(corsOptions));
app.options("*",cors(corsOptions));
app.use(express.json({ limit: '1mb' }));

app.get("/api/health",(req,res) => 
    res.json({ status: "ok", time: new Date().toISOString() })
);
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/habits", habitRoutes);
app.use("/api/logs", logRoutes);
app.use("/api/ai", aiRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 8000;

connectDB().then(() => {
    app.listen(PORT, () => {   
        console.log(`Server running on port ${PORT}`);
    });
})
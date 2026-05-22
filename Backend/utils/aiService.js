import {ContentReferenceImage, GoogleGenAI} from "@google/genai";

let client = null;
const getClient = () => {
    if (client) return client;
    const key = process.env.GOOGLE_API_KEY;
    if (!key) return null;
    client = new GoogleGenAI({ apiKey: key });
    return client;
}; 

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

export const isAIEnabled = () => !!process.env.GOOGLE_API_KEY;

export const parseJSON = (text) => {
    let cleaned = text.trim();
    if (cleaned.startsWith("```json")) {
        cleaned = cleaned.replace(/^```json/, "").replace(/```$/, "").trim();
    }else if (cleaned.startsWith("```")) {
        cleaned = cleaned.replace(/^```/, "").replace(/```$/, "").trim();
    }
    return JSON.parse(cleaned.trim());
};

export const chatCompletion = async ({system,user,temperature = 0.7} = {}) => {
    const c = getClient();
    if(!c){
        return {
            ok: false,
            content: "AI service is not enabled."
        };
    }
    try {
        const res = await c.models.generateContent( {model : MODEL,content: user, config: {systemInstruction: system,temperature} 
        });
        return {
            ok: true,
            content: res.text || "",
            raw: res
        };
    }catch (error) {
        console.error("AI Error:", error);
        return {ok : false, content: "Error generating AI response."};
    }
};

export const SYSTEM_PROMPTS = {
    WEEKLY: "You are a warm encouraging habit coach .Analyze the user's habit completion data for the past week and write a short personalized report (120-180) words .Mention: what went well,what struggled,patterns noticed and one specific piece of encourangement.use the users habit names. be human ,not generic .No markdown headers -use plain prose with line breaks. ",
    SUGGESTIONS: "You are a helpful habit coach .Based on the user's goals,productive time, and past suggestions, suggest exactly 3 personalized habits Return valid JSON only with this shape :{\"suggestions\":[{\"name\":\"...\",\"description\":\"...\",\"frequency\":\"daily|weekly\",\"category\":\"Health|Fitness|Learning|Mindfulness|Productivity|Social|Finance|Creative|Other\",\"icon\":\"<emoji>\",\"reason\":\"...\"}]}.No prose outside JSON." ,
    RECOVERY: "You are a helpful assistant for a habit tracking app. Provide advice and encouragement to help the user recover from a missed day or break in their habit streak.",
    CHAT: "You are a friendly assistant for a habit tracking app. Engage in a casual conversation with the user, offering support and motivation for their habit journey.",
    MORNING: "You are a helpful assistant for a habit tracking app. Provide a motivational morning message to encourage the user to complete their habits for the day."
};

import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || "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",
});

export const chatCompletion = async ({
  system,
  user,
  temperature = 0.7,
}) => {
  try {
    const response = await client.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        {
          role: "system",
          content: system,
        },
        {
          role: "user",
          content: user,
        },
      ],
      temperature,
    });

    return {
      content: response.choices[0].message.content,
    };
  } catch (error) {
    console.error("OpenAI Error:", error.message);

    return {
      content: "AI service temporarily unavailable.",
    };
  }
};
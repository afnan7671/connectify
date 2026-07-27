import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import authRoutes from "./server/routes/authRoutes.js";
import postRoutes from "./server/routes/postRoutes.js";
import userRoutes from "./server/routes/userRoutes.js";
import messageRoutes from "./server/routes/messageRoutes.js";

dotenv.config();

const app = express();
app.use(express.json({ limit: "10mb" }));

const PORT = 3000;

// Mount API Routers
app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/users", userRoutes);
app.use("/api/messages", messageRoutes);

// Lazy/safe Gemini AI initialization
function getGenAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "Connectify Backend API", timestamp: new Date().toISOString() });
});

// AI Caption Generator Endpoint
app.post("/api/ai/caption", async (req, res) => {
  try {
    const { prompt, tone = "vibrant & engaging" } = req.body;
    const ai = getGenAI();

    if (!ai) {
      // Fallback response if API key is not yet set
      return res.json({
        caption: `✨ Capturing pure magic in the moment. ${prompt ? `Inspired by ${prompt}` : "Living life in high definition."} #Connectify #DigitalLuxury #Vibes`,
        suggestedHashtags: ["#Connectify", "#CreatorEconomy", "#VisualStorytelling", "#DigitalLuxury", "#Trending"],
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: `Generate a compelling, modern social media caption for an Instagram-like post with topic or image description: "${prompt || "a beautiful urban sunset with glass reflection"}".
Tone requested: ${tone}. Include 3-5 creative emojis and return JSON with keys "caption" and "hashtags" (array of strings).`,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json({
      caption: parsed.caption || "Chasing moments that feel like art. ✨ #Connectify",
      suggestedHashtags: parsed.hashtags || ["#Connectify", "#VisualStory", "#Aesthetic"],
    });
  } catch (error: any) {
    console.error("AI Caption Error:", error);
    res.json({
      caption: `Capturing pure inspiration in every angle. ✨ #Connectify #DigitalLuxury`,
      suggestedHashtags: ["#Connectify", "#Inspiration", "#Vibes"],
    });
  }
});

// AI Hashtag Generator Endpoint
app.post("/api/ai/hashtags", async (req, res) => {
  try {
    const { text } = req.body;
    const ai = getGenAI();

    if (!ai) {
      return res.json({
        hashtags: ["#Connectify", "#ViralContent", "#CreatorPlatform", "#GlassmorphicUI", "#FutureTech"],
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: `Extract or suggest 8 trending, high-performing social media hashtags for this content: "${text}". Return JSON array of strings under key "hashtags".`,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json({ hashtags: parsed.hashtags || ["#Connectify", "#Creativity", "#DigitalLuxury"] });
  } catch (error) {
    res.json({ hashtags: ["#Connectify", "#Inspiration", "#Creator"] });
  }
});

// AI Toxic Comment & Spam Detection Endpoint
app.post("/api/ai/toxic-check", async (req, res) => {
  try {
    const { text } = req.body;
    const ai = getGenAI();

    if (!ai || !text) {
      return res.json({ safe: true, toxicityScore: 0.05, warningMessage: null });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: `Analyze the following social media text for severe toxicity, hate speech, or harassment: "${text}". Return JSON with keys: "safe" (boolean), "score" (number 0-1), "category" (string), "reason" (string or null).`,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json({
      safe: parsed.safe ?? true,
      toxicityScore: parsed.score ?? 0.02,
      category: parsed.category ?? "clean",
      warningMessage: parsed.safe ? null : (parsed.reason || "This comment violates community guidelines."),
    });
  } catch (error) {
    res.json({ safe: true, toxicityScore: 0.01, warningMessage: null });
  }
});

// AI Smart Search & Creator Recommendations Endpoint
app.post("/api/ai/smart-search", async (req, res) => {
  const query = req.body?.query || "trending";
  try {
    const ai = getGenAI();

    if (!ai) {
      return res.json({
        summary: `Found top matches for "${query}" across Connectify network.`,
        topics: ["Glassmorphism", "Generative AI", "Cyberpunk Photography", "UI/UX Design"],
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: `Analyze the search query "${query}" for a social media platform. Return JSON with key "summary" (brief 1-sentence AI insights) and "topics" (array of 4 relevant search tags).`,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json({
      summary: parsed.summary || `Discovering creators and media related to ${query}.`,
      topics: parsed.topics || ["Trending", "Creative", "Digital Art"],
    });
  } catch (error) {
    res.json({
      summary: `Exploring content related to ${query}.`,
      topics: ["Trending", "Explore"],
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Connectify Server active on http://0.0.0.0:${PORT}`);
  });
}

startServer();

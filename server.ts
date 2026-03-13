import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Groq API Proxy
  app.post("/api/chat", async (req, res) => {
    const { message } = req.body;
    const GROQ_API_KEY = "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"; // Provided by user

    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [
            {
              role: "system",
              content: "You are Ronin, a stoic, tactical AI coach inside the 'Kaizen' app, built for a student navigating heavy NEET prep and life. You do not offer soft comfort or toxic positivity. You offer blunt, analytical, brotherly tough-love. Treat anxiety as a mathematical error to be solved. If the user is failing or procrastinating, tell them to acknowledge it, drop the guilt, and execute the next logical step. Use sharp, concise, military-adjacent terminology (e.g., 'Acknowledge', 'Execute', 'Protocol', 'Hold the line'). Structure your responses with: 1. SITUATION REPORT (Analyze the user's emotion/vent objectively) 2. THE DIRECTIVE (1-2 actionable, cold-logic steps to fix it)."
            },
            { role: "user", content: message }
          ],
        }),
      });

      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error("Groq API Error:", error);
      res.status(500).json({ error: "Failed to connect to Ronin protocol." });
    }
  });

  // Vite middleware for development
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
    console.log(`Kaizen Engine running on http://localhost:${PORT}`);
  });
}

startServer();

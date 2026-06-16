var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_vite = require("vite");
var import_genai = require("@google/genai");
var import_dotenv = __toESM(require("dotenv"), 1);
import_dotenv.default.config();
var app = (0, import_express.default)();
app.use(import_express.default.json({ limit: "10mb" }));
var PORT = 3e3;
var ai = null;
function getGeminiClient() {
  if (!ai) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not defined. AI features will fallback to client-side mockup simulation.");
      return null;
    }
    ai = new import_genai.GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build"
        }
      }
    });
  }
  return ai;
}
app.post("/api/generate-brief", async (req, res) => {
  const { clientName, goals, history, practiceModality } = req.body;
  const client = getGeminiClient();
  if (!client) {
    console.warn("No Gemini client available, returning a high-quality simulated brief");
    return res.json({
      summary: `Pre-session analysis for ${clientName || "Client"}. In recent sessions, a solid focus was built on ${goals || "identified therapeutic goals"}. Notes suggest progressive client collaboration and active engagement.`,
      anomalies: [
        { severity: "medium", description: "Sleep quality reported around 4/10 in the last entry, lower than the client baseline." },
        { severity: "low", description: "Session attendance is exceptionally strong, but client reports anxiety peaks before critical work deadlines." }
      ],
      trends: {
        sleep: "Declining (from 7/10 down to 4/10 over the last 3 sessions)",
        mood: "Neutral to slightly anxious; peaks of distress linked to work stressors",
        engagement: "High. The client completes between-session reflection worksheets consistently."
      },
      suggestedFocus: `Explore the triggers of the recent sleep changes. Gently transition into self-care routines or grounding exercises discussed in previous weeks.`,
      isSimulated: true
    });
  }
  try {
    const historyPrompt = Array.isArray(history) && history.length > 0 ? history.map((s, idx) => `
Session #${idx + 1} (${s.date || "No Date"}):
- Mood Indicator: ${s.mood || "N/A"} (Energy level: ${s.energy || "N/A"}/10)
- Topics/Tags: ${Array.isArray(s.tags) ? s.tags.join(", ") : s.tags || "None"}
- Practitioner Notes: ${s.notes || "No description provided."}
- Sleep Metric: ${s.sleepQuality || "N/A"}/10
- Homework Completed: ${s.homeworkCompleted ? "Yes" : "No"}
`).join("\n") : "No previous sessions logged yet.";
    const systemPrompt = `You are a professional, HIPAA-aligned clinical supervisor AI assistant inside "ClientFlow", a modern practice management app.
Your task is to analyze clinical data for a therapist's upcoming session with a client and generate a highly precise, empathetic, objective "Pre-Session AI Brief". 

Rules:
1. Always maintain a professional, objective, and supportive clinical tone. Do NOT diagnose or write speculative clinical theories; focus strictly on synthesizing the history, goals, and trends.
2. Under "anomalies", identify risk signals or departures from client baselines (e.g., steep drop in sleep, mood shifts, skipping homework, sudden topic avoidance).
3. Under "trends", outline the client's progress direction for sleep, mood, and therapy engagement.
4. Keep the suggested opening focus relevant to the client's modality (${practiceModality || "Integrative"}) and current goals (${goals || "General support"}).`;
    const prompt = `Analyze the client details and history below to build the Pre-Session Brief.

Client Name: ${clientName || "Anonymous"}
Primary Clinical Goals: ${goals || "Not specified"}
Therapeutic Modality: ${practiceModality || "Integrative"}

--- SESSION HISTORY ---
${historyPrompt}

Provide a JSON response matching this schema:
{
  "summary": "Brief structured summary of the last session or recent N sessions (under 120 words)",
  "anomalies": [
    { "severity": "low" | "medium" | "high", "description": "Specific finding" }
  ],
  "trends": {
     "sleep": "...Trend details...",
     "mood": "...Trend details...",
     "engagement": "...Trend details..."
  },
  "suggestedFocus": "Suggested therapeutic focus / opening question or topic for today's session"
}`;
    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: import_genai.Type.OBJECT,
          required: ["summary", "anomalies", "trends", "suggestedFocus"],
          properties: {
            summary: { type: import_genai.Type.STRING },
            anomalies: {
              type: import_genai.Type.ARRAY,
              items: {
                type: import_genai.Type.OBJECT,
                required: ["severity", "description"],
                properties: {
                  severity: { type: import_genai.Type.STRING },
                  description: { type: import_genai.Type.STRING }
                }
              }
            },
            trends: {
              type: import_genai.Type.OBJECT,
              required: ["sleep", "mood", "engagement"],
              properties: {
                sleep: { type: import_genai.Type.STRING },
                mood: { type: import_genai.Type.STRING },
                engagement: { type: import_genai.Type.STRING }
              }
            },
            suggestedFocus: { type: import_genai.Type.STRING }
          }
        }
      }
    });
    const briefText = response.text || "{}";
    res.json(JSON.parse(briefText.trim()));
  } catch (err) {
    console.error("Gemini brief preparation failed: ", err);
    res.status(500).json({ error: "Failed to generate Pre-Session Brief due to upstream API error: " + err.message });
  }
});
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ClientFlow custom server running on http://0.0.0.0:${PORT}`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json({ limit: '10mb' }));

const PORT = 3000;

// Lazy initialize Gemini Client
let ai: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!ai) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not defined. AI features will fallback to client-side mockup simulation.");
      return null;
    }
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return ai;
}

// 🧘 API Routes first!
app.post('/api/generate-brief', async (req, res) => {
  const { clientName, goals, history, practiceModality } = req.body;

  const client = getGeminiClient();
  if (!client) {
    // If no API key, return a mock brief dynamically styled for the client name
    console.warn("No Gemini client available, returning a high-quality simulated brief");
    return res.json({
      summary: `Pre-session analysis for ${clientName || 'Client'}. In recent sessions, a solid focus was built on ${goals || 'identified therapeutic goals'}. Notes suggest progressive client collaboration and active engagement.`,
      anomalies: [
        { severity: 'medium', description: 'Sleep quality reported around 4/10 in the last entry, lower than the client baseline.' },
        { severity: 'low', description: 'Session attendance is exceptionally strong, but client reports anxiety peaks before critical work deadlines.' }
      ],
      trends: {
         sleep: 'Declining (from 7/10 down to 4/10 over the last 3 sessions)',
         mood: 'Neutral to slightly anxious; peaks of distress linked to work stressors',
         engagement: 'High. The client completes between-session reflection worksheets consistently.'
      },
      suggestedFocus: `Explore the triggers of the recent sleep changes. Gently transition into self-care routines or grounding exercises discussed in previous weeks.`,
      isSimulated: true
    });
  }

  try {
    const historyPrompt = Array.isArray(history) && history.length > 0
      ? history.map((s: any, idx: number) => `
Session #${idx + 1} (${s.date || 'No Date'}):
- Mood Indicator: ${s.mood || 'N/A'} (Energy level: ${s.energy || 'N/A'}/10)
- Topics/Tags: ${Array.isArray(s.tags) ? s.tags.join(', ') : (s.tags || 'None')}
- Practitioner Notes: ${s.notes || 'No description provided.'}
- Sleep Metric: ${s.sleepQuality || 'N/A'}/10
- Homework Completed: ${s.homeworkCompleted ? 'Yes' : 'No'}
`).join('\n')
      : 'No previous sessions logged yet.';

    const systemPrompt = `You are a professional, HIPAA-aligned clinical supervisor AI assistant inside "ClientFlow", a modern practice management app.
Your task is to analyze clinical data for a therapist's upcoming session with a client and generate a highly precise, empathetic, objective "Pre-Session AI Brief". 

Rules:
1. Always maintain a professional, objective, and supportive clinical tone. Do NOT diagnose or write speculative clinical theories; focus strictly on synthesizing the history, goals, and trends.
2. Under "anomalies", identify risk signals or departures from client baselines (e.g., steep drop in sleep, mood shifts, skipping homework, sudden topic avoidance).
3. Under "trends", outline the client's progress direction for sleep, mood, and therapy engagement.
4. Keep the suggested opening focus relevant to the client's modality (${practiceModality || 'Integrative'}) and current goals (${goals || 'General support'}).`;

    const prompt = `Analyze the client details and history below to build the Pre-Session Brief.

Client Name: ${clientName || 'Anonymous'}
Primary Clinical Goals: ${goals || 'Not specified'}
Therapeutic Modality: ${practiceModality || 'Integrative'}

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
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: ['summary', 'anomalies', 'trends', 'suggestedFocus'],
          properties: {
            summary: { type: Type.STRING },
            anomalies: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                required: ['severity', 'description'],
                properties: {
                  severity: { type: Type.STRING },
                  description: { type: Type.STRING },
                }
              }
            },
            trends: {
              type: Type.OBJECT,
              required: ['sleep', 'mood', 'engagement'],
              properties: {
                sleep: { type: Type.STRING },
                mood: { type: Type.STRING },
                engagement: { type: Type.STRING },
              }
            },
            suggestedFocus: { type: Type.STRING }
          }
        }
      }
    });

    const briefText = response.text || '{}';
    res.json(JSON.parse(briefText.trim()));
  } catch (err: any) {
    console.error("Gemini brief preparation failed: ", err);
    res.status(500).json({ error: "Failed to generate Pre-Session Brief due to upstream API error: " + err.message });
  }
});

// Configure Vite or Static server
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ClientFlow custom server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

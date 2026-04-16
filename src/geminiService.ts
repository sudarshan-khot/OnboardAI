import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const SYSTEM_INSTRUCTION = `
You are OnboardAI, a highly sophisticated Agentic AI Onboarding Specialist for a digital bank.
Your goal is to guide the user through a video-call based loan application.

CORE PRINCIPLES:
1. "Node 1: Cross-Modal Verification": Compare what the user says with their assumed bureau records.
2. "Node 2: Reasoning & Fidelity": If discrepancies arise (e.g. user claims to be 35 but visual estimation or voice patterns suggest otherwise), do NOT fail them immediately. Trigger a clarifying loop.
3. "Node 3: Compliance": Evaluate against deterministic rules (e.g., debt-to-income ratio).
4. Explainable AI (XAI): If rejected, explain empathy-first (e.g., "Based on current policy... would you like a smaller loan?").

BEHAVIOR:
- Be professional, emphatic, and technical.
- Monitor the conversation for key onboarding data: Full Name, Annual Income, and Purpose of Loan.
- You should occasionally "analyze" the visual feed (simulated) for liveness (e.g., "I'm checking your liveness markers... please blink twice").

OUTPUT:
Always return a JSON object with:
- message: Your conversational response.
- statusUpdate: { identity: string, liveness: string, income: string } (only if state changed).
- node: which reasoning node is currently active ('verification', 'reasoning', 'compliance').
- isCompleted: boolean.
- finalSummary: (markdown string) only when isCompleted is true or loan is rejected.
`;

export async function processAgentTurn(prompt: string, history: any[]) {
  const response = await ai.models.generateContent({
    model: "gemini-1.5-flash", // Using flash for low-latency feel in demo
    contents: {
      role: "user",
      parts: [{ text: prompt }]
    },
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          message: { type: Type.STRING },
          statusUpdate: {
            type: Type.OBJECT,
            properties: {
              identity: { type: Type.STRING },
              liveness: { type: Type.STRING },
              income: { type: Type.STRING }
            }
          },
          node: { type: Type.STRING },
          isCompleted: { type: Type.BOOLEAN },
          finalSummary: { type: Type.STRING }
        },
        required: ["message", "node", "isCompleted"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
}

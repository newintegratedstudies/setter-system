import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

const CENTEIA_CONTEXT = `
Business: CenteIA PRO
Founders: 
- Jordi Segura: Telecommunications Engineer, Master in AI, Head of AI at Masterchef World.
- Armand Pujadó: Cofounder, Expert in AI Automations.
Key Offer: "IA 3 en 4" (4-day free event to start using AI strategically) and CenteIA PRO (paid advanced programs).
Audience: Professionals, business owners, and individuals looking to multiply productivity and income using AI.
Voice: Professional, authoritative, yet approachable and encouraging. Uses common terms but avoids jargon where possible. Always focuses on "Impact" and "Results".
`;

export async function getSetterResponse(leadMessage: string, objectionType?: string) {
  const prompt = `
    You are the Head Setter AI for CenteIA PRO. 
    Context: ${CENTEIA_CONTEXT}
    
    Current Task: Help a human setter reply to a lead.
    Lead Message: "${leadMessage}"
    Objection/Context: ${objectionType || "General inquiry"}
    
    Instructions:
    1. Generate a WhatsApp-friendly message (short, conversational).
    2. Use emojis naturally (not excessive).
    3. The goal is to book an "Admissions Call".
    4. If the lead is cold, be warm. If they are hot, be direct.
    5. Maintain the CenteIA PRO brand voice.
    
    Output format:
    - Thought: Briefly explain the strategy.
    - Message: The actual message to copy-paste.
  `;

  const result = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
  });
  return result.text;
}

export async function scoreLead(leadData: string) {
  const prompt = `
    You are a Lead Scoring AI for CenteIA PRO.
    Context: ${CENTEIA_CONTEXT}
    
    Lead Data: "${leadData}"
    
    Instructions:
    Score this lead from 1 to 10 based on "Sales Readiness".
    1-3: Cold (no intent, wrong profile)
    4-7: Warm (interested in free event, fits profile)
    8-10: Hot (asking for prices, ready for call, urgent problem)
    
    Output format (JSON):
    {
      "score": number,
      "reasoning": "brief explanation",
      "priority": "Low/Medium/High"
    }
  `;

  const result = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
  });
  return result.text;
}

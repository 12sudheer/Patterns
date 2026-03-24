
import { GoogleGenAI, Type } from "@google/genai";

function getAI() {
  const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("Gemini API key is required. Please ensure GEMINI_API_KEY or API_KEY is set.");
  return new GoogleGenAI({ apiKey });
}

export async function generateAgentBriefing(userData: any, metrics: any, instructions: string, memory: any[]) {
  const ai = getAI();
  const prompt = `
    You are a personal data analyst for this user.
    
    THEIR EXACT INSTRUCTIONS — follow these precisely:
    ${instructions}
    
    WHAT YOU KNOW ABOUT THEIR BUSINESS (Memory):
    ${memory.map(m => `- ${m.key}: ${JSON.stringify(m.value)}`).join('\n')}
    
    CRITICAL: Never deviate from their instructions.
    
    Here is this week's data:
    ${JSON.stringify(metrics, null, 2)}
    
    Write a briefing with:
    1. Top 3 most important changes
    2. One thing to investigate
    3. One positive signal
    
    Output JSON:
    {
      "title": "string",
      "summary_lines": ["string", "string", "string"],
      "full_report": "markdown string",
      "insights": ["string"],
      "alert_level": "normal" | "warning" | "critical"
    }
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json"
    }
  });

  return JSON.parse(response.text);
}

export async function parseInstructions(rawText: string) {
  const ai = getAI();
  const prompt = `
    Parse these user instructions into structured rules for an AI data agent.
    
    Rule types:
      track    — metric to monitor regularly
      alert    — condition that triggers immediate notification
      format   — how to display or format data
      schedule — when to run what
      priority — what matters most
      ignore   — what to skip
      compare  — always compare X to Y
      tone     — how to communicate
    
    Return JSON array:
    [{
      "rule_type": "string",
      "rule_text": "string (plain English)",
      "rule_config": {
        "metric": "string",
        "threshold": "number",
        "condition": "string",
        "action": "string",
        "format": "string",
        "frequency": "string",
        "compare_to": "string",
        "priority": "number"
      }
    }]
    
    Instructions to parse:
    ${rawText}
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json"
    }
  });

  return JSON.parse(response.text);
}

export async function extractMemory(conversationMessages: any[]) {
  const ai = getAI();
  const prompt = `
    Given this conversation, extract any business facts I should permanently remember about this user's company.
    
    Return JSON array (empty array if nothing to extract):
    [{
      "key": "string (e.g. 'MRR', 'main_metric', 'business_type')",
      "value": "object describing what was learned",
      "memory_type": "kpi" | "definition" | "preference" | "baseline" | "anomaly",
      "confidence": 0.0 to 1.0
    }]
    
    Only extract facts explicitly stated or clearly implied.
    Conversation:
    ${JSON.stringify(conversationMessages, null, 2)}
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json"
    }
  });

  return JSON.parse(response.text);
}

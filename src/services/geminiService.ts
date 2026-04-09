import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface AnalysisResult {
  riskLevel: "Low" | "Medium" | "High" | "Critical";
  isScam: boolean;
  confidence: number;
  flags: string[];
  explanation: string;
  recommendation: string;
}

const ANALYSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    riskLevel: {
      type: Type.STRING,
      description: "The risk level of the content: Low, Medium, High, or Critical",
    },
    isScam: {
      type: Type.BOOLEAN,
      description: "Whether the content is likely a scam",
    },
    confidence: {
      type: Type.NUMBER,
      description: "Confidence score from 0 to 100",
    },
    flags: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of specific red flags detected",
    },
    explanation: {
      type: Type.STRING,
      description: "Detailed explanation of why this was flagged",
    },
    recommendation: {
      type: Type.STRING,
      description: "Actionable advice for the user",
    },
  },
  required: ["riskLevel", "isScam", "confidence", "flags", "explanation", "recommendation"],
};

export async function analyzeText(text: string): Promise<AnalysisResult> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        text: `Analyze the following message for potential scam indicators. 
        Look for:
        - Urgency or threats (e.g., "emergency", "account locked")
        - Requests for money or sensitive info
        - Too-good-to-be-true offers (e.g., fake job listings)
        - Unusual language or grammar
        - Impersonation of authority or family members
        
        Message: "${text}"`,
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: ANALYSIS_SCHEMA,
      systemInstruction: "You are an expert scam detection AI. Your goal is to protect vulnerable users from online fraud, deepfakes, and deceptive job listings. Be thorough and objective.",
    },
  });

  return JSON.parse(response.text || "{}") as AnalysisResult;
}

export async function analyzeAudio(base64Data: string, mimeType: string): Promise<AnalysisResult> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType,
            },
          },
          {
            text: `Analyze this audio snippet for potential scam indicators. 
            Look for:
            - Deepfake voice characteristics (unnatural pauses, robotic tones)
            - Deceptive intent in the speech
            - High-pressure tactics or emotional manipulation
            - Requests for immediate money transfers`,
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: ANALYSIS_SCHEMA,
      systemInstruction: "You are an expert scam detection AI specializing in audio analysis and deepfake detection. Your goal is to protect vulnerable users from voice-based fraud. Be thorough and objective.",
    },
  });

  return JSON.parse(response.text || "{}") as AnalysisResult;
}

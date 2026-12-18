import { GoogleGenAI } from '@google/genai';
import { env } from '../../config/env.js';

const client = env.GEMINI_API_KEY
  ? new GoogleGenAI({ apiKey: env.GEMINI_API_KEY })
  : null;

/** Provider-specific code belongs here so the feature service stays provider-agnostic. */
export async function rewriteFeedbackWithGemini(input: string): Promise<string> {
  if (!client) throw new Error('Gemini is not configured.');

  const response = await client.models.generateContent({
    model: env.GEMINI_MODEL,
    contents: input,
    config: {
      systemInstruction: 'You help a manager write a monthly employee-feedback comment. The input contains an optional draft and 1–5 ratings for output quality, reliability, and teamwork. Use every provided rating to shape the wording: reflect higher ratings as strengths, lower ratings as constructive areas to focus on, and middle ratings in balanced language. When a draft exists, preserve its meaning. When no draft exists, write a concise, balanced comment based only on the rating profile. Ratings do not tell you why a score was given, so never invent examples, events, causes, traits, or performance facts. Do not mention an employee name or repeat raw scores. Return only the suggested comment for the manager to review and edit.',
      temperature: 0.3,
      maxOutputTokens: 400,
    },
  });

  return response.text?.trim() ?? '';
}

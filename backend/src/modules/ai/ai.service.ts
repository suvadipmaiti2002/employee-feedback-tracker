import { isAiConfigured } from '../../config/env.js';
import { rewriteFeedbackWithGemini } from '../../integrations/gemini/gemini.client.js';
import { HttpError } from '../../utils/http-error.js';

export async function suggestFeedback(draft: string, scores?: { outputQuality: number; reliability: number; teamwork: number }) {
  if (!isAiConfigured) throw new HttpError(503, 'AI feedback suggestions are not configured.', 'AI_NOT_CONFIGURED');

  try {
    const input = JSON.stringify({
      draft: draft.trim() || null,
      ratings: scores ? {
        outputQuality: scores.outputQuality,
        reliability: scores.reliability,
        teamwork: scores.teamwork,
      } : null,
    });
    const suggestion = await rewriteFeedbackWithGemini(input);
    if (!suggestion) throw new HttpError(502, 'The AI provider returned an empty suggestion.', 'AI_EMPTY_RESPONSE');
    return suggestion.slice(0, 4000);
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(502, 'The AI service is temporarily unavailable. You can still submit the original comment.', 'AI_UNAVAILABLE');
  }
}

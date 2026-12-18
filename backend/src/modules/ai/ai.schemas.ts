import { z } from 'zod';

export const feedbackSuggestionSchema = z.object({
  draft: z.string().trim().max(2000).optional().default(''),
  scores: z.object({
    outputQuality: z.number().int().min(1).max(5),
    reliability: z.number().int().min(1).max(5),
    teamwork: z.number().int().min(1).max(5),
  }).optional(),
}).refine((input) => input.draft.length >= 10 || Boolean(input.scores), {
  message: 'Provide a draft of at least 10 characters or ratings to generate a suggestion.',
});

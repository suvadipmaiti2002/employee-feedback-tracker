import type { Request, Response } from 'express';
import { asyncHandler } from '../../middleware/async-handler.js';
import { suggestFeedback } from './ai.service.js';

export const createFeedbackSuggestion = asyncHandler(async (req: Request, res: Response) => {
  const suggestion = await suggestFeedback(req.body.draft, req.body.scores);
  res.json({ data: { suggestion } });
});

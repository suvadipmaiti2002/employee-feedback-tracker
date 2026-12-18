import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/authenticate.js';
import { validateBody } from '../../middleware/validate.js';
import { createFeedbackSuggestion } from './ai.controller.js';
import { feedbackSuggestionSchema } from './ai.schemas.js';

export const aiRouter = Router();
aiRouter.use(authenticate, requireRole('manager'));
aiRouter.post('/feedback-suggestion', validateBody(feedbackSuggestionSchema), createFeedbackSuggestion);

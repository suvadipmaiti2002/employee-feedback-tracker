import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/authenticate.js';
import { validateBody, validateParams, validateQuery } from '../../middleware/validate.js';
import { deleteReviewController, getEmployeeHistory, getMonthlyReviews, postReview, putReviewController } from './reviews.controller.js';
import { createReviewSchema, historyQuerySchema, listReviewsQuerySchema, reviewIdParamsSchema, updateReviewSchema } from './reviews.schemas.js';
import { employeeIdParamsSchema } from '../employees/employees.schemas.js';

export const managerReviewsRouter = Router();
managerReviewsRouter.use(authenticate, requireRole('manager'));
managerReviewsRouter.get('/', validateQuery(listReviewsQuerySchema), getMonthlyReviews);
managerReviewsRouter.post('/', validateBody(createReviewSchema), postReview);
managerReviewsRouter.put('/:reviewId', validateParams(reviewIdParamsSchema), validateBody(updateReviewSchema), putReviewController);
managerReviewsRouter.delete('/:reviewId', validateParams(reviewIdParamsSchema), deleteReviewController);

export const employeeHistoryRouter = Router();
employeeHistoryRouter.use(authenticate, requireRole('manager'));
employeeHistoryRouter.get('/:employeeId/reviews', validateParams(employeeIdParamsSchema), validateQuery(historyQuerySchema), getEmployeeHistory);

import type { Request, Response } from 'express';
import { asyncHandler } from '../../middleware/async-handler.js';
import type { AuthenticatedUser } from '../../types/user.js';
import { createReview, deleteReview, listEmployeeHistory, listMonthlyReviews, updateReview } from './reviews.service.js';

export const postReview = asyncHandler(async (req: Request, res: Response) => {
  const review = await createReview(req.body, req.user as AuthenticatedUser);
  res.status(201).json({ data: review });
});

export const putReviewController = asyncHandler(async (req: Request, res: Response) => {
  const params = res.locals.validatedParams as { reviewId: string };
  const review = await updateReview(params.reviewId, req.body, (req.user as AuthenticatedUser).id);
  res.json({ data: review });
});

export const deleteReviewController = asyncHandler(async (req: Request, res: Response) => {
  const params = res.locals.validatedParams as { reviewId: string };
  const result = await deleteReview(params.reviewId, (req.user as AuthenticatedUser).id);
  res.json({ data: result });
});

export const getMonthlyReviews = asyncHandler(async (_req: Request, res: Response) => {
  const query = res.locals.validatedQuery as { month?: string; employeeId?: string } | undefined;
  const reviews = await listMonthlyReviews(query?.month, query?.employeeId);
  res.json({ data: reviews });
});

export const getEmployeeHistory = asyncHandler(async (req: Request, res: Response) => {
  const params = res.locals.validatedParams as { employeeId: string };
  const query = res.locals.validatedQuery as { from?: string; to?: string } | undefined;
  const reviews = await listEmployeeHistory(params.employeeId, query?.from, query?.to);
  res.json({ data: reviews });
});

export const getReviewsForEmployee = asyncHandler(async (req: Request, res: Response) => {
  const user = req.user as AuthenticatedUser;
  const reviews = await listEmployeeHistory(user.id);
  res.json({ data: reviews });
});

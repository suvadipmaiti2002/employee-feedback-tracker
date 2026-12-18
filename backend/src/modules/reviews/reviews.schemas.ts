import { z } from 'zod';

const monthSchema = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Use YYYY-MM format.');
const scoreSchema = z.number().int().min(1).max(5);

export const createReviewSchema = z.object({
  employeeId: z.string().uuid(),
  reviewMonth: monthSchema,
  outputQuality: scoreSchema,
  reliability: scoreSchema,
  teamwork: scoreSchema,
  comment: z.string().trim().min(1).max(2000),
});

export const updateReviewSchema = createReviewSchema.omit({ employeeId: true });
export const reviewIdParamsSchema = z.object({ reviewId: z.string().uuid() });

export const listReviewsQuerySchema = z.object({
  month: monthSchema.optional(),
  employeeId: z.string().uuid().optional(),
});

export const historyQuerySchema = z.object({
  from: monthSchema.optional(),
  to: monthSchema.optional(),
});

import type { z } from 'zod';
import { db } from '../../lib/db.js';
import type { AuthenticatedUser } from '../../types/user.js';
import { HttpError } from '../../utils/http-error.js';
import type { createReviewSchema } from './reviews.schemas.js';

type CreateReviewInput = z.infer<typeof createReviewSchema>;
type UpdateReviewInput = Omit<CreateReviewInput, 'employeeId'>;

const reviewColumns = 'id, employee_id, manager_id, review_month, output_quality, reliability, teamwork, comment, created_at';
const qualifiedReviewColumns = `r.${reviewColumns.split(', ').join(', r.')}`;

function isUniqueViolation(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === '23505';
}

export async function createReview(input: CreateReviewInput, manager: AuthenticatedUser) {
  try {
    const employeeResult = await db.query(
      "select id from public.profiles where id = $1 and role = 'employee' and active = true limit 1",
      [input.employeeId],
    );
    if (!employeeResult.rows[0]) throw new HttpError(404, 'Active employee was not found.', 'EMPLOYEE_NOT_FOUND');

    const { rows } = await db.query(
      `insert into public.reviews
        (employee_id, manager_id, review_month, output_quality, reliability, teamwork, comment)
       values ($1, $2, $3, $4, $5, $6, $7)
       returning ${reviewColumns}`,
      [input.employeeId, manager.id, `${input.reviewMonth}-01`, input.outputQuality, input.reliability, input.teamwork, input.comment],
    );
    return rows[0];
  } catch (error) {
    if (error instanceof HttpError) throw error;
    if (isUniqueViolation(error)) throw new HttpError(409, 'A review already exists for this employee and month.', 'REVIEW_ALREADY_EXISTS');
    throw new HttpError(500, 'Unable to save review.', 'REVIEW_CREATE_FAILED');
  }
}

export async function updateReview(reviewId: string, input: UpdateReviewInput, managerId: string) {
  try {
    const { rows } = await db.query(
      `update public.reviews
       set review_month = $1, output_quality = $2, reliability = $3, teamwork = $4, comment = $5
       where id = $6 and manager_id = $7
       returning ${reviewColumns}`,
      [`${input.reviewMonth}-01`, input.outputQuality, input.reliability, input.teamwork, input.comment, reviewId, managerId],
    );
    if (!rows[0]) throw new HttpError(404, 'Review was not found or is not managed by this manager.', 'REVIEW_NOT_FOUND');
    return rows[0];
  } catch (error) {
    if (error instanceof HttpError) throw error;
    if (isUniqueViolation(error)) throw new HttpError(409, 'A review already exists for this employee and month.', 'REVIEW_ALREADY_EXISTS');
    throw new HttpError(500, 'Unable to update review.', 'REVIEW_UPDATE_FAILED');
  }
}

export async function deleteReview(reviewId: string, managerId: string) {
  try {
    const { rows } = await db.query(
      'delete from public.reviews where id = $1 and manager_id = $2 returning id',
      [reviewId, managerId],
    );
    if (!rows[0]) throw new HttpError(404, 'Review was not found or is not managed by this manager.', 'REVIEW_NOT_FOUND');
    return rows[0];
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(500, 'Unable to delete review.', 'REVIEW_DELETE_FAILED');
  }
}

export async function listMonthlyReviews(month?: string, employeeId?: string) {
  const values: unknown[] = [];
  const conditions: string[] = [];
  if (month) {
    values.push(`${month}-01`);
    conditions.push(`r.review_month = $${values.length}`);
  }
  if (employeeId) {
    values.push(employeeId);
    conditions.push(`r.employee_id = $${values.length}`);
  }
  const where = conditions.length ? `where ${conditions.join(' and ')}` : '';
  try {
    const { rows } = await db.query(
      `select ${qualifiedReviewColumns},
              jsonb_build_object('full_name', e.full_name, 'email', e.email) as employee,
              jsonb_build_object('full_name', m.full_name) as manager
       from public.reviews r
       join public.profiles e on e.id = r.employee_id
       join public.profiles m on m.id = r.manager_id
       ${where}
       order by r.review_month desc, r.created_at desc`,
      values,
    );
    return rows;
  } catch {
    throw new HttpError(500, 'Unable to load reviews.', 'REVIEWS_READ_FAILED');
  }
}

export async function listEmployeeHistory(employeeId: string, from?: string, to?: string) {
  const values: unknown[] = [employeeId];
  const conditions = ['r.employee_id = $1'];
  if (from) {
    values.push(`${from}-01`);
    conditions.push(`r.review_month >= $${values.length}`);
  }
  if (to) {
    values.push(`${to}-01`);
    conditions.push(`r.review_month <= $${values.length}`);
  }
  try {
    const { rows } = await db.query(
      `select ${qualifiedReviewColumns},
              jsonb_build_object('full_name', m.full_name) as manager
       from public.reviews r
       join public.profiles m on m.id = r.manager_id
       where ${conditions.join(' and ')}
       order by r.review_month desc, r.created_at desc`,
      values,
    );
    return rows;
  } catch {
    throw new HttpError(500, 'Unable to load review history.', 'REVIEW_HISTORY_READ_FAILED');
  }
}

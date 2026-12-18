import { Router } from 'express';
import { authenticate, requireRole } from '../../middleware/authenticate.js';
import { validateQuery } from '../../middleware/validate.js';
import { getEmployeeById, getEmployees } from './employees.controller.js';
import { employeeIdParamsSchema, listEmployeesQuerySchema } from './employees.schemas.js';
import { getReviewsForEmployee } from '../reviews/reviews.controller.js';
import { validateParams } from '../../middleware/validate.js';

export const employeesRouter = Router();

employeesRouter.use(authenticate, requireRole('manager'));
employeesRouter.get('/', validateQuery(listEmployeesQuerySchema), getEmployees);
employeesRouter.get('/:employeeId', validateParams(employeeIdParamsSchema), getEmployeeById);

export const employeeSelfRouter = Router();
employeeSelfRouter.get('/me/reviews', authenticate, requireRole('employee'), getReviewsForEmployee);

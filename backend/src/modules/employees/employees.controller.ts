import type { Request, Response } from 'express';
import { asyncHandler } from '../../middleware/async-handler.js';
import { getEmployee, listEmployees } from './employees.service.js';

export const getEmployees = asyncHandler(async (req: Request, res: Response) => {
  const query = res.locals.validatedQuery as { search?: string; active?: 'true' | 'false' } | undefined;
  const employees = await listEmployees(query?.search, query?.active ? query.active === 'true' : undefined);
  res.json({ data: employees });
});

export const getEmployeeById = asyncHandler(async (req: Request, res: Response) => {
  const params = res.locals.validatedParams as { employeeId: string };
  const employee = await getEmployee(params.employeeId);
  res.json({ data: employee });
});

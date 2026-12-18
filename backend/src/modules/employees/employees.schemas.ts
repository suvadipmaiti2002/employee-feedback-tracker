import { z } from 'zod';

export const employeeIdParamsSchema = z.object({ employeeId: z.string().uuid() });
export const listEmployeesQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  active: z.enum(['true', 'false']).optional(),
});

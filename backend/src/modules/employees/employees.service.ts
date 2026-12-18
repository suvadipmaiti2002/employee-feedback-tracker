import { db } from '../../lib/db.js';
import { HttpError } from '../../utils/http-error.js';

export async function listEmployees(search?: string, active?: boolean) {
  const values: unknown[] = [];
  const conditions = ["role = 'employee'"];
  if (typeof active === 'boolean') {
    values.push(active);
    conditions.push(`active = $${values.length}`);
  }
  if (search) {
    values.push(`%${search}%`);
    conditions.push(`full_name ilike $${values.length}`);
  }
  try {
    const { rows } = await db.query(
      `select id, full_name, email, role, active from public.profiles where ${conditions.join(' and ')} order by full_name`,
      values,
    );
    return rows;
  } catch {
    throw new HttpError(500, 'Unable to load employees.', 'EMPLOYEES_READ_FAILED');
  }
}

export async function getEmployee(employeeId: string) {
  try {
    const { rows } = await db.query(
      "select id, full_name, email, role, active from public.profiles where id = $1 and role = 'employee' limit 1",
      [employeeId],
    );
    if (!rows[0]) throw new HttpError(404, 'Employee was not found.', 'EMPLOYEE_NOT_FOUND');
    return rows[0];
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(500, 'Unable to load employee.', 'EMPLOYEE_READ_FAILED');
  }
}

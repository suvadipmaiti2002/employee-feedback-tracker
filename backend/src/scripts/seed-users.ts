import 'dotenv/config';
import { z } from 'zod';
import { db } from '../lib/db.js';
import { hashPassword } from '../modules/auth/password.js';

const seedConfig = z.object({
  NODE_ENV: z.string().default('development'),
  SEED_MANAGER_PASSWORD: z.string().min(6),
  SEED_EMPLOYEE_PASSWORD: z.string().min(6),
}).parse(process.env);

if (seedConfig.NODE_ENV === 'production') {
  throw new Error('The demo-user seed script must not run in production.');
}

const managerPasswordHash = await hashPassword(seedConfig.SEED_MANAGER_PASSWORD);
const employeePasswordHash = await hashPassword(seedConfig.SEED_EMPLOYEE_PASSWORD);

const demoUsers = [
  { id: '00000000-0000-4000-8000-000000000001', full_name: 'Demo Manager', email: 'manager@example.test', role: 'manager', active: true, password_hash: managerPasswordHash },
  { id: '00000000-0000-4000-8000-000000000002', full_name: 'John Employee', email: 'john@example.test', role: 'employee', active: true, password_hash: employeePasswordHash },
  { id: '00000000-0000-4000-8000-000000000003', full_name: 'Jordan Employee', email: 'jordan@example.test', role: 'employee', active: true, password_hash: employeePasswordHash },
  { id: '00000000-0000-4000-8000-000000000004', full_name: 'Morgan Employee', email: 'morgan@example.test', role: 'employee', active: true, password_hash: employeePasswordHash },
  { id: '00000000-0000-4000-8000-000000000005', full_name: 'Avery Chen', email: 'avery.chen@example.test', role: 'employee', active: true, password_hash: employeePasswordHash },
  { id: '00000000-0000-4000-8000-000000000006', full_name: 'Samira Patel', email: 'samira.patel@example.test', role: 'employee', active: true, password_hash: employeePasswordHash },
  { id: '00000000-0000-4000-8000-000000000007', full_name: 'Mateo Rivera', email: 'mateo.rivera@example.test', role: 'employee', active: true, password_hash: employeePasswordHash },
  { id: '00000000-0000-4000-8000-000000000008', full_name: 'Priya Nair', email: 'priya.nair@example.test', role: 'employee', active: true, password_hash: employeePasswordHash },
  { id: '00000000-0000-4000-8000-000000000009', full_name: 'Noah Williams', email: 'noah.williams@example.test', role: 'employee', active: true, password_hash: employeePasswordHash },
  { id: '00000000-0000-4000-8000-000000000010', full_name: 'Leila Hassan', email: 'leila.hassan@example.test', role: 'employee', active: true, password_hash: employeePasswordHash },
];

const client = await db.connect();
try {
  await client.query('begin');
  for (const user of demoUsers) {
    await client.query(
      `insert into public.profiles (id, full_name, email, role, active, password_hash)
       values ($1, $2, $3, $4, $5, $6)
       on conflict (id) do update set
         full_name = excluded.full_name,
         email = excluded.email,
         role = excluded.role,
         active = excluded.active,
         password_hash = excluded.password_hash`,
      [user.id, user.full_name, user.email, user.role, user.active, user.password_hash],
    );
  }
  await client.query('commit');
  const employeeEmails = demoUsers.filter((user) => user.role === 'employee').map((user) => user.email);
  console.info(`Seeded ${demoUsers.length} demo users. Manager: manager@example.test; employees: ${employeeEmails.join(', ')}.`);
} catch (error) {
  await client.query('rollback');
  throw error;
} finally {
  client.release();
  await db.end();
}

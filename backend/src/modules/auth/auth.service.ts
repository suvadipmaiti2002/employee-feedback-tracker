import { SignJWT } from 'jose';
import { env } from '../../config/env.js';
import { db } from '../../lib/db.js';
import type { AuthenticatedUser, UserRole } from '../../types/user.js';
import { HttpError } from '../../utils/http-error.js';
import { verifyPassword } from './password.js';

function publicUser(user: AuthenticatedUser) {
  return { id: user.id, fullName: user.fullName, email: user.email, role: user.role };
}

export async function login(email: string, password: string) {
  const { rows } = await db.query<{
    id: string; full_name: string; email: string; role: string; active: boolean; password_hash: string | null;
  }>(
    'select id, full_name, email, role, active, password_hash from public.profiles where email = $1 limit 1',
    [email],
  );
  const profile = rows[0];

  if (!profile || !profile.active || !profile.password_hash || !(await verifyPassword(password, profile.password_hash))) {
    throw new HttpError(401, 'Email or password is incorrect.', 'INVALID_CREDENTIALS');
  }
  if (profile.role !== 'manager' && profile.role !== 'employee') {
    throw new HttpError(403, 'This account has no valid application role.', 'INVALID_ROLE');
  }

  const user: AuthenticatedUser = {
    id: profile.id,
    fullName: profile.full_name,
    email: profile.email,
    role: profile.role as UserRole,
  };
  const secret = new TextEncoder().encode(env.JWT_SECRET);
  const accessToken = await new SignJWT({})
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setSubject(user.id)
    .setIssuer('crystal-people-api')
    .setAudience('crystal-people-client')
    .setIssuedAt()
    .setExpirationTime(`${env.JWT_EXPIRES_IN_SECONDS}s`)
    .sign(secret);

  return {
    accessToken,
    tokenType: 'Bearer',
    expiresIn: env.JWT_EXPIRES_IN_SECONDS,
    user: publicUser(user),
  };
}

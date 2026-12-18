import type { NextFunction, Request, Response } from 'express';
import { jwtVerify } from 'jose';
import { env } from '../config/env.js';
import { db } from '../lib/db.js';
import type { AuthenticatedUser, UserRole } from '../types/user.js';
import { HttpError } from '../utils/http-error.js';

function isRole(value: unknown): value is UserRole {
  return value === 'manager' || value === 'employee';
}

export async function authenticate(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const token = req.header('authorization')?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) {
    next(new HttpError(401, 'A bearer access token is required.', 'UNAUTHENTICATED'));
    return;
  }

  let subject: string | undefined;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(env.JWT_SECRET), {
      algorithms: ['HS256'],
      issuer: 'crystal-people-api',
      audience: 'crystal-people-client',
    });
    subject = payload.sub;
  } catch {
    next(new HttpError(401, 'Invalid or expired access token.', 'UNAUTHENTICATED'));
    return;
  }

  if (!subject) {
    next(new HttpError(401, 'Invalid access token.', 'UNAUTHENTICATED'));
    return;
  }

  // Load the current role from the database so a role change takes effect without waiting for token expiry.
  const { rows } = await db.query<{
    id: string; full_name: string; email: string; role: string; active: boolean;
  }>('select id, full_name, email, role, active from public.profiles where id = $1 limit 1', [subject]);
  const profile = rows[0];
  if (!profile) {
    next(new HttpError(401, 'Account is inactive or unavailable.', 'UNAUTHENTICATED'));
    return;
  }
  if (!profile.active || !isRole(profile.role)) {
    next(new HttpError(401, 'Account is inactive or unavailable.', 'UNAUTHENTICATED'));
    return;
  }

  req.user = {
    id: profile.id,
    fullName: profile.full_name,
    email: profile.email,
    role: profile.role,
  } satisfies AuthenticatedUser;
  next();
}

export function requireRole(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) return next(new HttpError(401, 'Authentication is required.', 'UNAUTHENTICATED'));
    if (!roles.includes(req.user.role)) return next(new HttpError(403, 'You do not have access to this resource.', 'FORBIDDEN'));
    next();
  };
}

import type { Request, Response } from 'express';
import { asyncHandler } from '../../middleware/async-handler.js';
import { login } from './auth.service.js';

export const loginController = asyncHandler(async (req: Request, res: Response) => {
  const result = await login(req.body.email, req.body.password);
  res.json({ data: result });
});

export const currentUserController = asyncHandler(async (req: Request, res: Response) => {
  const { id, fullName, email, role } = req.user!;
  res.json({ data: { id, fullName, email, role } });
});

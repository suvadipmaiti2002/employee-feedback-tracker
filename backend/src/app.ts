import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/error-handler.js';
import { aiRouter } from './modules/ai/ai.routes.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { employeesRouter, employeeSelfRouter } from './modules/employees/employees.routes.js';
import { employeeHistoryRouter, managerReviewsRouter } from './modules/reviews/reviews.routes.js';
import { healthRouter } from './modules/health/health.routes.js';

export const app = express();

app.disable('x-powered-by');
app.use(cors({
  origin(origin, callback) {
    if (!origin || env.CORS_ORIGINS.includes(origin)) return callback(null, true);
    return callback(new Error('Origin is not allowed by CORS.'));
  },
  credentials: true,
}));
app.use(express.json({ limit: '32kb' }));

const api = express.Router();
api.use('/health', healthRouter);
api.use('/auth', authRouter);
api.use('/employees', employeeSelfRouter);
api.use('/employees', employeesRouter);
api.use('/employees', employeeHistoryRouter);
api.use('/reviews', managerReviewsRouter);
api.use('/ai', aiRouter);
app.use(env.API_BASE_PATH, api);

app.use(notFound);
app.use(errorHandler);

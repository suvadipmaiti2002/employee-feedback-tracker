import { Pool, types } from 'pg';
import { env } from '../config/env.js';

// PostgreSQL DATE values represent calendar dates, not instants. Keep them as
// YYYY-MM-DD strings so JSON serialization cannot shift a review into the prior month.
types.setTypeParser(1082, (value) => value);

export const db = new Pool({
  connectionString: env.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
});

db.on('error', (error) => {
  console.error('Unexpected idle PostgreSQL client error:', error);
});

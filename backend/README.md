# Crystal People API

Node.js + TypeScript + Express REST API for the Crystal People (Lite) assignment. The API owns login, JWT verification, role checks, review CRUD, Supabase database access, and the optional AI feedback helper.

## Requirements

- Node.js 20 or newer
- A Supabase project
- A Gemini API key for the optional AI feedback helper ([Google AI Studio](https://aistudio.google.com/app/apikey))

## Setup

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Fill in `.env` with the PostgreSQL connection string from the Supabase Dashboard's **Connect** panel, a random `JWT_SECRET` of at least 32 characters, and manager/employee seed passwords. To enable feedback suggestions, set `GEMINI_API_KEY`; `GEMINI_MODEL` defaults to `gemini-3.5-flash-lite`. Keep both the Gemini key and database connection string only in the backend environment; never commit them or send them to the frontend. Use the session pooler connection string if your local network cannot reach the direct IPv6 endpoint. [Supabase connection options](https://supabase.com/docs/guides/database/connecting-to-postgres).

From `backend/`, run `npm run db:migrate` to apply pending files in `supabase/migrations/` in order. The runner records each filename and SHA-256 checksum in `app_meta.schema_migrations`, takes a PostgreSQL advisory lock to avoid concurrent runs, and wraps each migration in a transaction. It refuses to silently accept edits to an already applied migration; create a new migration file for later schema changes. Then run `npm run db:seed`. The seed script hashes passwords from `SEED_MANAGER_PASSWORD` and `SEED_EMPLOYEE_PASSWORD`; demo employees share the employee password. Never put plaintext passwords in SQL or source control.

If you already applied these initial migrations manually in the SQL Editor, the current migration SQL is idempotent and can be run once through this script to initialize its tracking table. From then on, use the script for schema updates so the tracking history remains accurate.

Start the API in development:

```powershell
npm run dev
```

Check `http://localhost:4000/api/v1/health`. Use `npm run build` followed by `npm start` for a built server.

## Login

Call `POST /api/v1/auth/login` with an email and password. The API verifies the stored scrypt password hash and returns a short-lived JWT. Send it on protected requests as `Authorization: Bearer <accessToken>`. `GET /api/v1/auth/me` returns the current user. Logout means discarding the access token; when it expires, sign in again.

## API routes

All routes are under `/api/v1` by default.

| Method | Route | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/health` | Public | Liveness check |
| POST | `/auth/login` | Public | Verify credentials and issue JWT |
| GET | `/auth/me` | Signed-in user | Return current profile and role |
| GET | `/employees` | Manager | List active employees; optional `search` and `active` filters |
| GET | `/employees/:employeeId` | Manager | Read an employee profile |
| GET | `/employees/me/reviews` | Employee | Read the signed-in employee's history |
| GET | `/employees/:employeeId/reviews` | Manager | Read one employee's history; optional `from` and `to` month filters |
| GET | `/reviews` | Manager | List reviews; optional `month=YYYY-MM` and `employeeId` filters |
| POST | `/reviews` | Manager | Create a monthly review |
| PUT | `/reviews/:reviewId` | Creating manager | Update their review |
| DELETE | `/reviews/:reviewId` | Creating manager | Delete their review |
| POST | `/ai/feedback-suggestion` | Manager | Get an editable comment suggestion from an optional draft and review ratings |

Review request body:

```json
{
  "employeeId": "00000000-0000-4000-8000-000000000002",
  "reviewMonth": "2026-12",
  "outputQuality": 4,
  "reliability": 5,
  "teamwork": 4,
  "comment": "Consistently delivered careful work and supported teammates."
}
```

Scores must be integers from 1–5. The database enforces one review per employee/month; duplicates return HTTP 409. The AI route never saves a review. The manager must inspect and submit the final comment separately.

The AI suggestion request accepts `scores` (`outputQuality`, `reliability`, and `teamwork`, each 1–5) and an optional `draft`. A draft may be omitted when ratings are provided, allowing the model to suggest wording from the score profile alone. Scores inform tone and focus; they are not evidence for inventing specific events or reasons. The manager must still edit or accept the suggestion before review submission.

Migration `0003_review_reliability.sql` renames the former `attendance` database column to `reliability` while preserving existing review values. Apply it with `npm run db:migrate` before running this version of the API.

## Production notes

- Use HTTPS and configure `CORS_ORIGINS` to the exact deployed frontend origin(s).
- Use HTTPS and set `DATABASE_URL`, `GEMINI_API_KEY`, and JWT secrets in the hosting provider's secret store. Set strong passwords for seeded accounts or replace them before public deployment.
- The API reads the current active profile and role from the database on each protected request. Only trusted administrators should change roles.
- This prototype has role checks but not a manager-to-team assignment table. Add explicit team membership/authorization before using it beyond the assignment.
- JWTs expire after `JWT_EXPIRES_IN_SECONDS` (one hour by default); a refresh-token and revocation flow is not included.
- Use a managed logging/monitoring provider and configure backups/retention for the Supabase project before real use.

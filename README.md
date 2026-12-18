# Bloomdesk

Bloomdesk is a monthly employee check-in application. Managers record monthly reviews with ratings and written feedback; employees can view their scores and feedback over time.

## Features

- Separate manager and employee experiences with email/password sign-in and backend-issued JWTs.
- Manager dashboard with team review status, review-month filtering, review history, and review editing.
- Employee feedback timeline with month filtering.
- Monthly ratings for Output Quality, Reliability, and Teamwork, each scored from 1 to 5.
- Optional AI-assisted review comment suggestions using the ratings and an optional draft. Suggestions remain editable and are never submitted automatically.
- Supabase-hosted PostgreSQL persistence with one review per employee per month.

## Technology

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Axios
- **Backend:** Node.js, TypeScript, Express 5, Zod, JWT
- **Database:** Supabase-hosted PostgreSQL via `pg`
- **AI:** Google Gemini, called by the backend only

## Repository layout

```text
frontend/                       React + TypeScript + Vite application
backend/                        Express API
backend/supabase/migrations/    Ordered PostgreSQL migrations
backend/src/scripts/seed-users.ts  Repeatable demo-user seed
TECHNICAL_OVERVIEW.md           Architecture and implementation notes
user-guide.md                   Demo account and workflow guide
```

## Local setup

### Backend

1. Create a Supabase project and copy a PostgreSQL connection string from its **Connect** panel. Use the session pooler if the host cannot reach the direct IPv6 endpoint.
2. From `backend/`, install packages and create the local environment file:

   ```powershell
   npm install
   Copy-Item .env.example .env
   ```

3. Set `DATABASE_URL`, a random `JWT_SECRET` of at least 32 characters, and `SEED_MANAGER_PASSWORD` / `SEED_EMPLOYEE_PASSWORD` in `backend/.env`. Optionally set `GEMINI_API_KEY` to enable AI suggestions.
4. Apply migrations and seed fictional demo accounts:

   ```powershell
   npm run db:migrate
   npm run db:seed
   ```

5. Start the API:

   ```powershell
   npm run dev
   ```

The API health endpoint is `http://localhost:4000/api/v1/health`.

### Frontend

1. From `frontend/`, install dependencies and create the environment file:

   ```powershell
   npm install
   Copy-Item .env.example .env
   ```

2. Set `VITE_API_BASE_URL` if the API is not at `http://localhost:4000/api/v1`.
3. Start the Vite development server:

   ```powershell
   npm run dev
   ```

## Deployment

The frontend and API deploy as separate services. Configure the frontend's `VITE_API_BASE_URL` to the deployed API's `/api/v1` URL. Configure the API's `CORS_ORIGINS` to the deployed frontend origin and set `NODE_ENV=production`, `DATABASE_URL`, and a strong `JWT_SECRET` in the hosting provider's environment settings. Keep database and AI credentials on the backend; `VITE_` variables are public in the browser build.

Before deploying, apply pending migrations to the intended demo database and prepare demo users. The seed script intentionally refuses to run when `NODE_ENV=production`; seed a separate fictional demo database from a trusted environment instead. Never run the demo seed against real employee data.

## Documentation

- [Technical overview](TECHNICAL_OVERVIEW.md)
- [Contributor and agent instructions](AGENTS.md)
- [Backend API and setup guide](backend/README.md)

## Prototype limits

This is an assessment/demo prototype. It has role checks but no manager-to-team membership authorization, and it does not implement refresh-token or token-revocation flows. Use fictional data only until team-level authorization and production operational controls are added.

## Security

Never commit populated `.env` files, database connection strings, JWT secrets, or AI provider keys. Do not place backend secrets in frontend environment variables. Share demo passwords privately, not in this repository.

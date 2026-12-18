# Agent and contributor instructions

## Project Overview

- **Purpose:** Crystal People (Lite) helps managers record monthly employee check-ins and lets employees review their scores and written feedback over time.
- **Tech stack:** Node.js 20+, TypeScript, Express 5, React + TypeScript (planned), Supabase hosted PostgreSQL, backend-issued JWTs, npm.
- **Architecture:** The repository is organized as frontend and backend applications. The React client calls a versioned JSON REST API; the Express API validates requests, applies role checks, and accesses Supabase-hosted PostgreSQL through the `pg` connection pool. AI provider requests are made only by the backend.
- **Assessment scope:** Approximately 20 team members, manager and employee roles, one monthly review per employee, three 1–5 scores, written feedback, and one meaningful AI-assisted workflow.

## Commands

Use npm scripts from the application directory. Do not rely on globally installed `tsc`, `tsx`, or other project tools.

Run backend commands from `backend/`:

- **Install dependencies:** `npm install`
- **Run dev server:** `npm run dev`
- **Run tests:** No test script exists yet. Add a test runner and script when implementing the test suite; do not report tests as passing when they were not run.
- **Run one test:** Not available until a test runner is configured.
- **Lint / format:** No lint or format scripts exist yet. Follow the established TypeScript style until these are added.
- **Typecheck:** `npm run typecheck`
- **Build:** `npm run build`
- **Start built server:** `npm start`

The frontend is a React + TypeScript + Vite application with Tailwind CSS. Run frontend commands from `frontend/`:

- **Install dependencies:** `npm install`
- **Run dev server:** `npm run dev`
- **Typecheck:** `npm run typecheck`
- **Build:** `npm run build`
- **Preview built app:** `npm run preview`

Configure the public API base URL with `VITE_API_BASE_URL` in `frontend/.env`; it defaults to `http://localhost:4000/api/v1`. Never place backend secrets in frontend environment variables.

## Project Structure and Key Files

- `backend/src/app.ts` — Express middleware and route composition.
- `backend/src/server.ts` — HTTP server startup and graceful shutdown.
- `backend/src/config/` — environment validation.
- `backend/src/integrations/gemini/gemini.client.ts` — isolated Google Gemini SDK integration; keep provider-specific code here.
- `backend/src/middleware/` — JWT authentication, role checks, request validation, and error handling.
- `backend/src/modules/` — feature modules (auth, employees, reviews, AI, health); keep routes, controllers, schemas, and services grouped by feature.
- `backend/src/scripts/seed-users.ts` — repeatable demo-user seed with password hashing.
- `backend/src/scripts/run-migrations.ts` — ordered, checksummed, transactional migration runner.
- `backend/src/lib/db.ts` — PostgreSQL connection pool for direct Supabase Postgres connections.
- `backend/supabase/migrations/` — source of truth for database schema changes; add a new migration for schema updates rather than silently editing an already-applied migration.
- `backend/supabase/migrations/` files are applied with `npm run db:migrate` from `backend/`; do not apply newer changes manually when using the runner.
- `backend/supabase/migrations/0002_backend_jwt_auth.sql` — password-hash column for backend-managed login.
- `backend/.env.example` — documented environment variable names with safe placeholder values.
- `backend/dist/` — generated build output; do not edit manually.
- `frontend/` — React + TypeScript + Vite + Tailwind application.
- `PLAN.md` — product scope, architecture, milestones, and definition of done.

## Coding Conventions and Gotchas

- Keep route handlers thin. Parse and validate input at the API boundary, put business and database work in services, and return errors through the shared error middleware.
- Prefer the existing `HttpError`, `asyncHandler`, and validation middleware over ad hoc response/error handling.
- Keep API paths under the configured version prefix (`/api/v1` by default) and return JSON envelopes consistent with neighboring routes.
- Validate route params, query strings, and request bodies with Zod. Enforce review score ranges and comment limits in both the API and PostgreSQL.
- Store review months as the first day of the month and preserve the unique `(employee_id, review_month)` constraint.
- Keep Supabase service credentials and AI provider keys on the backend only. Never expose them through frontend environment variables or commit populated `.env` files.
- Keep external-provider SDK calls in `backend/src/integrations/`; feature services should depend on the app-facing integration function, not provider request details.
- Hash passwords with the existing password helper; never store plaintext or return password hashes from API responses.
- Verify JWT signature, algorithm, issuer, audience, and expiration. Keep the signing secret on the server and read the current role from the database.
- The prototype has no refresh-token/revocation mechanism or manager-to-team assignment table; document those limits and do not claim those features exist.
- The current API has role checks but no manager-to-team membership model. Add explicit team authorization before using it for real employee data.
- The AI helper may suggest wording but must not invent performance facts or save feedback automatically. The manager must be able to edit or reject the suggestion.
- Do not add tests or claim they passed unless a test runner is configured and the relevant tests were actually run. When verification is requested, use the repository's npm scripts.
- Update README/API documentation when routes, environment variables, or setup steps change.

## Boundaries

- **Always:** Keep secrets and real employee data out of source control; preserve the assessment requirements; use migrations for schema changes; report checks accurately.
- **Before adding dependencies:** Check whether an existing dependency already solves the need, keep additions focused, and update the lockfile when dependencies are installed.
- **Database changes:** Make schema changes through a new migration and update seed data/types/docs as needed. Do not modify or drop real hosted data without explicit authorization.
- **Never:** Edit `backend/dist/` manually, commit `.env` or database credentials, expose `DATABASE_URL` to the browser, or run destructive Git commands such as `git reset --hard` or force-push without explicit authorization.

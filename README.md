# Crystal People (Lite)

A monthly performance check-in prototype for a small team. Managers submit monthly reviews; employees view their score history and manager feedback. The project is planned around a React frontend, a Node.js/Express REST API, and Supabase hosted PostgreSQL.

## Assessment requirements

- Manager and employee experiences.
- Monthly scores from 1–5 for Output Quality, Reliability, and Teamwork.
- A written manager comment on each review.
- Employee timeline of monthly scores and feedback.
- Supabase persistence, with one review per employee per month.
- A meaningful free AI API feature.
- Submission artifacts: hosted app link, GitHub link, one-page technical document, and a short AI rationale/future-improvements note.

## Project status

The backend includes email/password login with backend-issued JWTs, review CRUD, and Supabase persistence. The React frontend includes role-based manager and employee dashboards, monthly review creation, an optional AI writing helper, and an employee feedback timeline. Supabase credentials and migrations still need to be applied in your Supabase project.

See [PLAN.md](PLAN.md) for architecture, data model, API outline, and phased implementation milestones. See [AGENTS.md](AGENTS.md) for repository-level instructions for contributors and coding agents.

## Planned structure

```text
frontend/     React + TypeScript + Vite + Tailwind frontend
backend/      Node.js + TypeScript + Express REST API
backend/supabase/ SQL migrations
backend/src/scripts/seed-users.ts  repeatable password-hashing user seed
docs/         Technical submission document and AI reflection
```

The Express API is the frontend's data boundary. It connects to Supabase-hosted PostgreSQL with a server-side database connection and calls Gemini from the server so the API key stays private. Supabase provides the managed PostgreSQL database; a separately hosted PostgreSQL server is not planned.

## Planned setup

The backend setup is documented in [backend/README.md](backend/README.md). The local workflow is:

1. Create a Supabase project and copy its PostgreSQL connection string.
2. Copy `backend/.env.example` to `backend/.env`; set `DATABASE_URL`, JWT secret, and seed passwords.
3. From `backend/`, run `npm install`, `npm run db:migrate`, then `npm run db:seed`.
4. Start the Express API with `npm run dev`.
5. Optionally set `GEMINI_API_KEY` in `backend/.env` to enable the feedback writing suggestion.
6. From `frontend/`, run `npm install`, copy `.env.example` to `.env`, and set `VITE_API_BASE_URL` if the API is not at `http://localhost:4000/api/v1`.
7. Start the frontend with `npm run dev` from `frontend/`.

Never commit populated environment files or real credentials. `DATABASE_URL`, the JWT signing secret, and AI API key belong only in the server environment. The frontend must not receive them.

## Prototype identity model

The assessment permits hardcoded users. This implementation instead seeds a small set of demo accounts with hashed passwords and uses backend-issued JWTs for login, so the role-based API flow is explicit and can be extended later. Seed passwords come from backend environment variables and should be changed before any public demo.

## AI feature

Gemini suggests a clear, constructive review comment using the manager's optional draft and the output quality, reliability, and teamwork ratings. Provider code is isolated in `backend/src/integrations/gemini/`; the manager can edit or reject the suggestion, and it is never saved automatically. Ratings guide the wording but do not let the model invent events, reasons, or performance facts. The app should still allow a review submission if Gemini is unavailable. Requests avoid employee-identifying details.

## Documentation

- [Technical overview](TECHNICAL_OVERVIEW.md)
- [Project plan](PLAN.md)
- [Agent and contributor guidance](AGENTS.md)
- `docs/ai-reflection.md` — planned explanation of the AI choice and future improvements

The final two documents and deployment links will be produced after implementation.

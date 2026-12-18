# Bloomdesk — Technical Overview

## Project purpose

Bloomdesk is a lightweight monthly check-in tool for a small team. Managers record a review for each employee, and employees can revisit their scores and written feedback over time. A review contains 1–5 ratings for output quality, reliability, and teamwork, plus a manager comment.

## Architecture

```text
React + TypeScript + Vite + Tailwind
             │ Axios / JSON / Bearer JWT
             ▼
Express 5 + TypeScript API (/api/v1)
        ┌────┴───────────┐
        ▼                ▼
PostgreSQL via pg     Gemini via server-only integration
(Supabase hosted)
```

The frontend handles sign-in, manager and employee dashboards, review forms, month filters, and history views. The API is the security and data boundary: it validates requests with Zod, checks JWTs and database-backed roles, and accesses PostgreSQL through the `pg` pool. Axios attaches the signed-in user’s bearer token to protected requests. Supabase hosts PostgreSQL; the browser never connects to the database directly.

## Data and review rules

`profiles` stores user identity, active status, password hashes, and the `manager` or `employee` role. `reviews` stores the employee and manager IDs, review month, three scores, comment, and creation timestamp. Review months are stored as the first day of the month. A database unique constraint allows only one review per employee per month. PostgreSQL `DATE` values are kept as `YYYY-MM-DD` strings in API responses so timezone conversion cannot shift a review into the prior month.

Managers can list employees, filter the review cycle by month, create or edit reviews, and view an employee’s full review history. Employees can access only their own review history. The prototype does not yet associate managers with specific teams.

## AI workflow and challenge solved

The manager can ask Gemini to improve a draft comment or suggest one from the ratings alone. The backend sends the optional draft and three named scores: output quality, reliability, and teamwork. The model is instructed to use ratings to guide emphasis, preserve a supplied draft’s meaning, and avoid inventing examples, causes, or performance facts. Employee names are not sent. Suggestions remain editable and are never saved until the manager explicitly submits the review. Migration `0003_review_reliability.sql` renames the original `attendance` database column to `reliability` without discarding existing ratings.

**AI challenge:** Early suggestions could sound generic because numeric ratings alone do not explain what each score measures. I addressed this by sending named rating fields and describing how higher, middle, and lower scores should influence the comment. I also added a score-only suggestion path for managers who have not written a draft. Since a score cannot explain why an employee received it, the prompt explicitly prevents the model from making up reasons or specific events; the manager remains responsible for checking and editing the wording.

## Stack and local setup

- Frontend: React, TypeScript, Vite, Tailwind CSS, Axios, and Lucide icons.
- Backend: Node.js 20+, TypeScript, Express 5, Zod, `pg`, JWTs via `jose`, and the Google GenAI SDK.
- Database: Supabase-hosted PostgreSQL; schema changes are managed by the backend migration runner.

For local development, configure `backend/.env` with the database connection string, JWT secret, seed passwords, and optional Gemini settings. From `backend/`, run `npm install`, `npm run db:migrate`, `npm run db:seed`, and `npm run dev`. In `frontend/.env`, set `VITE_API_BASE_URL` if the API is not at `http://localhost:4000/api/v1`; then run `npm install` and `npm run dev` from `frontend/`. Secrets belong only in the backend environment.

## Current limits

This is an assessment prototype with seeded demo accounts. JWTs expire, but refresh-token and revocation flows are not implemented. Role checks exist, but manager-to-team membership authorization does not. Reliability is a manager-entered rating. AI output can be unavailable, and the review workflow remains usable without it.

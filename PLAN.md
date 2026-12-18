# Project plan: Crystal People (Lite)

## Purpose

Build a small internal performance check-in prototype for a 20-person team. Managers record monthly reviews; employees view their own feedback history. The product uses an AI feature to help managers turn draft feedback into clear, constructive wording.

## Architecture

```text
frontend/ React + TypeScript + Vite + Tailwind CSS
        │ HTTPS / JSON
        ▼
backend/ Node.js + TypeScript (Express REST API)
        ├── PostgreSQL connection pool (`pg`) ──► Supabase hosted PostgreSQL
        └── AI provider API (server-side only)
```

The browser should call the Express API. The API owns input validation, authorization checks for the prototype, database operations, and AI calls. Supabase is the managed PostgreSQL database; a separate PostgreSQL server is not needed.

## Roles and flows

### Manager

1. Select a team member and review month.
2. Enter integer scores from 1 through 5 for Output Quality, Reliability, and Teamwork.
3. Optionally write a draft comment, then request an AI suggestion grounded in the output quality, reliability, and teamwork ratings.
4. Review/edit the suggestion, then explicitly submit the review.
5. See whether a monthly review already exists and receive a clear duplicate error if it does.

### Employee

1. Open their own dashboard.
2. See reviews newest to oldest in a timeline.
3. Read the three dimension scores, manager comment, and review month for each entry.
4. See a useful empty state when no reviews exist.

## Proposed data model

### `profiles`

- `id`: UUID primary key
- `full_name`: text, required
- `email`: text, unique, required
- `password_hash`: scrypt hash, never returned by the API
- `role`: text constrained to `manager` or `employee`
- `active`: boolean, default true
- `created_at`: timestamptz, default now()

### `reviews`

- `id`: UUID primary key
- `employee_id`: UUID foreign key to `profiles.id`
- `manager_id`: UUID foreign key to `profiles.id`
- `review_month`: date representing the first day of the month
- `output_quality`: integer constrained to 1–5
- `reliability`: integer constrained to 1–5
- `teamwork`: integer constrained to 1–5
- `comment`: text, required with a reasonable length limit
- `created_at`: timestamptz, default now()
- Unique constraint on `(employee_id, review_month)`

Keep manager and employee attribution explicit. Consider a `review_month` check that the stored date is the first of a month, and add indexes for employee/month history and manager/month review lists.

## API outline

- `GET /api/health` — liveness check.
- `POST /api/auth/login` — verify email/password and issue a signed access JWT.
- `GET /api/auth/me` — return current user and database-backed role.
- `GET /api/employees` — manager's team list (demo data scope).
- `GET /api/reviews?month=YYYY-MM` — manager view of reviews for a month.
- `POST /api/reviews` — validate and create a monthly review.
- `PUT /api/reviews/:reviewId` and `DELETE /api/reviews/:reviewId` — update or delete a review created by the current manager.
- `GET /api/employees/:employeeId/reviews` — manager access to an employee's history; employees use `/api/employees/me/reviews` to access only their own.
- `POST /api/ai/feedback-suggestion` — accepts an optional draft and 1–5 ratings, returns a score-aware suggested comment; it does not save the review.

Use consistent JSON errors, appropriate HTTP statuses, and server-side validation. The final route names can be adjusted during implementation, but the user journeys should remain clear.

## AI feature recommendation

Use AI to suggest a respectful, constructive comment using the manager's optional draft and the output quality, reliability, and teamwork ratings. Preserve draft intent and never invent examples, causes, or performance facts from scores alone. Show the suggestion next to the draft, let the manager edit or reject it, and save only after explicit review submission. Handle provider failure by keeping the original draft usable.

Send only the draft comment and necessary score/context labels; omit employee name, email, and other identifying data. Keep provider credentials on the server. Document the selected free provider, limitations, and what would improve with more time.

## Delivery phases

### Phase 1 — Repository and app skeleton

- Build the API in `backend/` first: initialize Node.js/TypeScript, add Express, create the app/server entry points, and add a health endpoint.
- Check the health endpoint locally before adding data or business logic.
- After the backend foundation works, scaffold the React + TypeScript app in `frontend/` and connect it to the health endpoint.
- Add root scripts, formatting/lint conventions as appropriate, `.gitignore`, and `.env.example`.

**Done when:** the backend starts locally and its health endpoint responds. The frontend integration follows after the backend is ready.

### Backend-first implementation order

1. Initialize the Node.js project in `backend/` and configure TypeScript and Express.
2. Create a minimal Express app with JSON parsing, CORS configuration for local frontend development, and `GET /api/health`.
3. Run the API locally and confirm the health response.
4. Add centralized error handling and request validation.
5. Configure the server-side PostgreSQL pool and database schema.
6. Implement seeded password login, JWT authentication, database-backed roles, and review endpoints.
7. Add the AI suggestion endpoint using server-side credentials.
8. Once endpoints are stable, build the React UI in `frontend/` and integrate it with the API.

### Phase 2 — Supabase/PostgreSQL foundation

- Create Supabase project and configure local environment variables.
- Apply SQL migrations for profiles and reviews, constraints, indexes, and password hashes using the migration runner.
- Seed a manager and several employees with the backend seed script.
- Keep the PostgreSQL connection string exclusively on the server. Use parameterized SQL through the shared connection pool.

**Done when:** the API can list seeded team members and persist a valid review.

### Phase 3 — Login, roles, and review API

- Implement manager team/month list, create-review endpoint, and employee history endpoint.
- Add server validation, duplicate handling, password login, JWT verification, and database-backed role checks.
- Document that seeded accounts are for assignment demonstration only and use environment-provided passwords.

**Done when:** API flows demonstrate login, manager review creation, and employee-specific retrieval.

### Phase 4 — React dashboards

- [x] Build manager dashboard with employee/month selection, score inputs, comment box, and submit state.
- [x] Build employee timeline with scores, comment, dates, and empty/error/loading states.
- [x] Add a login form that sends the access token and routes users based on the returned role.
- [x] Add Axios API client, environment configuration, responsive layout, and Tailwind CSS.

**Done when:** a reviewer can complete both role journeys without manually editing the database.

### Phase 5 — AI feedback helper

- Implement backend-only provider integration and prompt guardrails.
- Add a suggestion action in the manager form; keep generated text editable and optional.
- Add unavailable/error handling and a privacy-conscious request payload.

**Done when:** the feature provides a useful rewrite, remains optional, and never blocks review submission when unavailable.

### Phase 6 — Polish and submission

- Add clear navigation, responsive layout, sample data, and validation feedback.
- Prepare deployment configuration for frontend, API, and Supabase.
- Write a one-page technical document and short AI rationale/future-improvements note.
- Provide hosted app URL and GitHub URL, then submit them with the documents using the assessment form.

**Done when:** the deployed demo supports both roles, persists data, demonstrates the AI helper, and all requested submission artifacts are ready.

## Definition of done

- [ ] Manager can create one review per employee/month with three valid scores and a comment.
- [ ] Duplicate employee/month reviews are rejected clearly.
- [ ] Employee sees only their own review history in the demo flow.
- [ ] Review records persist in Supabase PostgreSQL.
- [ ] AI suggestion is optional, editable, useful, and called from the backend.
- [ ] No secret credentials are exposed to the browser or committed.
- [ ] Hosted link, GitHub link, one-page technical document, and AI reflection are ready.

# Bloomdesk Demo User Guide

Bloomdesk is a monthly employee check-in demo. Managers record scores and written feedback; employees can review their feedback history over time.

## Open the demo

- **Live app:** `<add your deployed frontend URL>`
- **User guide page:** `<your deployed frontend URL>/guide`

## Demo login accounts

Use the demo-only accounts below. The manager password and employee password are different; ask the person sharing the demo for the current passwords through a private channel.

### Manager

- **Email:** `manager@example.test`
- **Password:** Shared privately; configured with `SEED_MANAGER_PASSWORD` when the demo users were seeded.

### Employees

All employee accounts use the same demo employee password, shared privately. It is configured with `SEED_EMPLOYEE_PASSWORD` when the demo users were seeded.

- `john@example.test` — John Employee
- `jordan@example.test` — Jordan Employee
- `morgan@example.test` — Morgan Employee
- `avery.chen@example.test` — Avery Chen
- `samira.patel@example.test` — Samira Patel
- `mateo.rivera@example.test` — Mateo Rivera
- `priya.nair@example.test` — Priya Nair
- `noah.williams@example.test` — Noah Williams
- `leila.hassan@example.test` — Leila Hassan

## Manager walkthrough

1. Sign in with the manager account.
2. On **Overview**, see the team and the current month’s review progress.
3. Open **Review cycle** and choose a review month to see who has a check-in for that month.
4. Select **New review**, choose an employee and month, and enter scores for **Output quality**, **Reliability**, and **Teamwork**.
5. Use the AI writing helper to draft a comment from the ratings. Review, edit, or reject its suggestion before saving; it does not submit feedback automatically.
6. Use an employee’s history action to review past check-ins or edit a review.

## Employee walkthrough

1. Sign out of the manager account.
2. Sign in with any employee email and the employee demo password.
3. Open **My feedback** to browse the feedback timeline and filter by month.
4. Review the scores and comments shared by the manager.

## Demo notes

- All names and performance information are fictional demo data.
- The AI writing helper may be unavailable if no Gemini API key is configured; reviews can still be created without it.
- This prototype does not yet enforce manager-to-team membership. Use demo data only, not confidential employee information.
- Never add real passwords, API keys, database URLs, or other secrets to this file or the repository.

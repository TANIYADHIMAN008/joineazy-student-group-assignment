# Joineazy – Student, Group & Assignment Management

Role-based full-stack app. **Students** form groups, open OneDrive links and confirm submissions (two-step). **Professors** post assignments, target all students or specific groups, and track progress.

**Stack:** React + Vite + Tailwind · Node.js + Express 5 · PostgreSQL · JWT · Docker

## Features
- JWT auth, roles `student` / `admin` (professor sign-up needs `ADMIN_SIGNUP_CODE`)
- Students: create a group, add/remove members by email or ID, view assignments, open OneDrive link, two-step confirm, progress bar
- Professors: create/edit assignments, assign to all or chosen groups, group-wise & student-wise status, analytics (totals + per-group progress bars)

## Run with Docker
```bash
docker compose up --build
# App: http://localhost:5173   API: http://localhost:4000/api/health
```
Professor access code (dev): `PROF2026`

## Run locally
```bash
# backend (needs a Postgres DB)
cd backend && cp .env.example .env && npm install && npm run dev
# frontend
cd frontend && cp .env.example .env && npm install && npm run dev
```
Tables are created automatically on backend start (`src/schema.sql`).

## API (all under `/api`, JWT via `Authorization: Bearer <token>`)
| Method | Path | Role | Purpose |
|---|---|---|---|
| POST | /auth/register | public | `{name,email,password,role,adminCode?}` |
| POST | /auth/login | public | returns `{token,user}` |
| GET | /auth/me | any | current user |
| GET | /groups/mine | student | my group + members |
| POST | /groups | student | `{name, members:[email\|id]}` |
| POST | /groups/:id/members | student | `{identifier}` add member |
| DELETE | /groups/:id/members/:userId | student | remove member |
| GET | /groups | admin | all groups |
| GET | /assignments | any | student: visible to my group + status; admin: all + counts |
| POST | /assignments | admin | create `{title,description,due_date,onedrive_link,assigned_to_all,group_ids}` |
| PUT | /assignments/:id | admin | edit |
| GET | /assignments/:id/status | admin | per-group / per-student confirmation |
| POST | /assignments/:id/confirm | student | `{confirm:true}` confirm for my group |
| GET | /analytics | admin | totals + per-group progress |

## Database schema
```mermaid
erDiagram
  users ||--o{ groups : creates
  groups ||--o{ group_members : has
  users ||--o| group_members : "belongs to (max 1)"
  users ||--o{ assignments : posts
  assignments ||--o{ assignment_groups : targets
  groups ||--o{ assignment_groups : receives
  assignments ||--o{ submissions : has
  groups ||--o{ submissions : makes
  users ||--o{ submissions : confirms
```
Tables: `users`, `groups`, `group_members` (UNIQUE user_id), `assignments` (`assigned_to_all` flag), `assignment_groups` (targeting), `submissions` (UNIQUE assignment_id+group_id, stores who confirmed and when).

## Architecture
```
React SPA (Vercel) --fetch+JWT--> Express API (Render/Railway/Docker) --pg--> PostgreSQL
```
Backend is split into `routes/` (auth, groups, assignments, analytics) + `middleware.js` (JWT + role guard) + `db.js`. Frontend: `Auth`, `Student`, `Admin` views over a small `api.js` client.

## Key design decisions
- **Submission is per group**, not per student: one confirmation covers the group, and we record which member confirmed (satisfies group- and student-wise tracking).
- **One group per student** enforced by a DB unique constraint, so assignment visibility is unambiguous.
- **Two-step confirmation**: UI modal (“Yes, I have submitted” → “Confirm”) plus the API requires `confirm:true`; a unique constraint prevents duplicates.
- **Authorization on the server**: role guards on every route; students can only manage their own group and confirm assignments targeted at it.
- Passwords hashed with bcrypt; parameterised SQL everywhere; professor sign-up gated by a secret code.

## Deployment
- **Frontend → Vercel/Netlify:** root `frontend`, build `npm run build`, output `dist`, env `VITE_API_URL=https://<your-api>/api`.
- **Backend → Render/Railway** (Dockerfile in `backend`) with a managed Postgres. Env: `DATABASE_URL`, `JWT_SECRET`, `ADMIN_SIGNUP_CODE`, `CORS_ORIGIN=https://<your-frontend>`, `PGSSL=true` if the provider requires SSL.

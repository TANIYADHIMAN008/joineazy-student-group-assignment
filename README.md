# Joineazy – Student, Group & Assignment Management System

A role-based full-stack web application that simplifies student group formation, assignment distribution, submission confirmation, and progress tracking.

Joineazy provides separate dashboards for students and professors, making academic collaboration and assignment management easier and more transparent.

## Project Overview

Joineazy enables students to:
- Register and securely log in.
- Create groups and manage group members.
- View assignments assigned to their groups.
- Access assignment resources through shared links.
- Confirm assignment submissions using a two-step confirmation process.
- Track group assignment completion.

Professors can:
- Create and edit assignments.
- Assign work to all students or selected groups.
- Monitor assignment completion.
- View group-wise and student-wise submission details.
- Track progress through dashboard analytics.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Authentication | JWT, bcrypt |
| API | REST API |
| Containerization | Docker, Docker Compose |
| Version Control | Git, GitHub |

## Key Features

### Student Dashboard
- Student registration and login.
- Group creation.
- Add and remove group members using email or student ID.
- View available assignments.
- Open assignment resource links.
- Two-step submission confirmation.
- Assignment progress tracking.

### Professor Dashboard
- Secure professor registration using an access code.
- Create and update assignments.
- Assign assignments to all students or selected groups.
- View group submission status.
- View individual confirmation details.
- Monitor assignment completion through analytics.

### Authentication and Security
- Password hashing using bcrypt.
- JWT-based authentication.
- Role-based authorization.
- Protected backend routes.
- Parameterized SQL queries.
- Environment variables for sensitive configuration.

## Application Architecture

```text
                React Frontend
                     |
                     | REST API + JWT
                     |
                Express Backend
                     |
                     | SQL Queries
                     |
                 PostgreSQL
```

The frontend communicates with the Express backend through REST APIs. The backend handles authentication, authorization, business logic, and database operations.

## Project Structure

```text
joineazy/
│
├── backend/
│   ├── src/
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── groups.js
│   │   │   ├── assignments.js
│   │   │   └── analytics.js
│   │   ├── db.js
│   │   ├── index.js
│   │   ├── middleware.js
│   │   └── schema.sql
│   ├── Dockerfile
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── Auth.jsx
│   │   ├── Admin.jsx
│   │   ├── Student.jsx
│   │   ├── api.js
│   │   ├── ui.jsx
│   │   └── main.jsx
│   ├── Dockerfile
│   ├── package.json
│   └── .env.example
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

## Database Design

The application uses PostgreSQL with the following main tables:

| Table | Purpose |
|---|---|
| users | Stores student and professor accounts |
| groups | Stores student groups |
| group_members | Maintains group membership |
| assignments | Stores assignment details |
| assignment_groups | Maps assignments to selected groups |
| submissions | Tracks group submission confirmations |

A group-level submission record stores the confirming student and confirmation timestamp.

## Installation and Setup

### Prerequisites
- Node.js and npm
- Docker Desktop
- Git

### Run Using Docker (Recommended)

1. Clone the repository:

```bash
git clone https://github.com/TANIYADHIMAN008/joineazy-student-group-assignment.git
cd joineazy-student-group-assignment
```

2. Configure your environment variables securely using the provided `.env.example` files and Docker Compose configuration.

Set your own strong values for:
- `JWT_SECRET`
- `ADMIN_SIGNUP_CODE`
- Database credentials
- Frontend/backend CORS settings

Never commit real secrets to GitHub.

3. Start the application:

```bash
docker compose up --build
```

4. Open the application:

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend health check | http://localhost:4000/api/health |

### Run Without Docker

Configure PostgreSQL and the backend environment variables first.

Backend:

```bash
cd backend
npm install
npm run dev
```

Frontend

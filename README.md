

# Joineazy – Student, Group & Assignment Management System

A role-based full-stack web application designed to simplify student group formation, assignment distribution, submission confirmation, and academic progress tracking.

Joineazy provides separate dashboards for students and professors, making academic collaboration and assignment management easier, more organized, and transparent.

## 🔗 Project Links

| Resource | Link |
|---|---|
| GitHub Repository | [View Source Code](https://github.com/TANIYADHIMAN008/joineazy-student-group-assignment) |
| Live Application | [Open Joineazy](https://joineazy-student-group-assignment-ten.vercel.app) |
| Backend API Health | [Check API Status](https://joineazy-backend-90ug.onrender.com/api/health) |
| Project Demo Video | [Watch Demo](https://drive.google.com/file/d/1z54vjo05wMB40MDyA_-B5M_TWPT8AZlg/view?usp=sharing) |

## 📌 Project Overview

Joineazy enables students to:

- Register and securely log in.
- Create groups and manage group members.
- Add or remove members using their email or student ID.
- View assignments assigned to their groups.
- Access assignment resources through shared OneDrive links.
- Confirm assignment submissions using a two-step confirmation process.
- Track group assignment completion through progress indicators.

Professors can:

- Register using a private professor access code.
- Create and edit assignments.
- Assign work to all students or selected groups.
- Monitor assignment completion.
- View group-wise and student-wise submission details.
- Track assignment progress through dashboard analytics.

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| Authentication | JWT, bcrypt |
| API | REST API |
| Containerization | Docker, Docker Compose |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |
| Database Hosting | Render PostgreSQL |
| Version Control | Git, GitHub |

## ✨ Key Features

### 1. Student Dashboard

- Student registration and login.
- Create a student group.
- Add and remove group members using email or student ID.
- View assignments available to the group.
- Open assignment resource links.
- Two-step submission confirmation.
- Real-time dashboard progress based on submission status.

### 2. Professor Dashboard

- Secure professor registration using an access code.
- Create new assignments.
- Edit existing assignments.
- Assign assignments to all students or selected groups.
- View assignment completion percentages.
- Monitor group-wise submission status.
- View which student confirmed a submission and when.
- Dashboard analytics showing students, groups, assignments, and confirmations.

### 3. Authentication and Security

- Password hashing using bcrypt.
- JWT-based authentication.
- Role-based authorization for students and professors.
- Protected backend API routes.
- Parameterized SQL queries.
- Environment variables for sensitive configuration.
- Server-side authorization for group and assignment operations.

### 4. Submission Tracking

- Group-level submission confirmation.
- Two-step confirmation through the student interface.
- Confirmation timestamp tracking.
- Records the student who confirmed the submission.
- Prevents duplicate group confirmations through database constraints.
- Group progress indicators for assignment completion.

## 🏗️ Application Architecture

```text
             React Frontend
           (Vite + Tailwind CSS)
                    |
                    |
             REST API + JWT
                    |
                    |
            Express Backend
              (Node.js)
                    |
                    |
              PostgreSQL
                Database
```

The frontend communicates with the Express backend through REST APIs. The backend manages authentication, authorization, business logic, assignment operations, and database interactions.

Docker Compose supports local development by running the frontend, backend, and PostgreSQL database together.

## 📁 Project Structure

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

## 🗄️ Database Design

Joineazy uses PostgreSQL to manage users, groups, assignments, and submission records.

### Main Database Tables

| Table | Purpose |
|---|---|
| `users` | Stores student and professor account details |
| `groups` | Stores student group information |
| `group_members` | Maintains group membership |
| `assignments` | Stores assignment details and resources |
| `assignment_groups` | Maps assignments to selected groups |
| `submissions` | Tracks group submission confirmations |

### Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ GROUPS : creates
    USERS ||--o| GROUP_MEMBERS : belongs_to
    GROUPS ||--o{ GROUP_MEMBERS : contains
    USERS ||--o{ ASSIGNMENTS : creates
    ASSIGNMENTS ||--o{ ASSIGNMENT_GROUPS : targets
    GROUPS ||--o{ ASSIGNMENT_GROUPS : receives
    ASSIGNMENTS ||--o{ SUBMISSIONS : has
    GROUPS ||--o{ SUBMISSIONS : submits
    USERS ||--o{ SUBMISSIONS : confirms

    USERS {
        int id PK
        string name
        string email UK
        string password_hash
        string role
    }

    GROUPS {
        int id PK
        string name
        int created_by FK
    }

    GROUP_MEMBERS {
        int group_id PK, FK
        int user_id PK, FK
    }

    ASSIGNMENTS {
        int id PK
        string title
        string description
        datetime due_date
        string onedrive_link
        boolean assigned_to_all
        int created_by FK
    }

    ASSIGNMENT_GROUPS {
        int assignment_id PK, FK
        int group_id PK, FK
    }

    SUBMISSIONS {
        int id PK
        int assignment_id FK
        int group_id FK
        int confirmed_by FK
        datetime confirmed_at
    }
```

A group-level submission record stores the confirming student and confirmation timestamp. Database constraints help maintain data integrity and prevent duplicate membership and submission records.

## ⚙️ Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js and npm
- Docker Desktop
- Git
- PostgreSQL (only required for running without Docker)

### 1. Clone the Repository

```bash
git clone https://github.com/TANIYADHIMAN008/joineazy-student-group-assignment.git

cd joineazy-student-group-assignment
```

### 2. Configure Environment Variables

Use the provided `.env.example` files as references.

Configure the following variables with your own values:

**Backend configuration**

```env
PORT=4000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_long_random_secret
ADMIN_SIGNUP_CODE=your_private_professor_access_code
CORS_ORIGIN=http://localhost:5173
PGSSL=false
```

**Frontend configuration**

Configure the API URL according to your local or deployed backend.

Never commit real passwords, database credentials, JWT secrets, or private access codes to GitHub.

### 3. Run Using Docker (Recommended)

From the project root directory, execute:

```bash
docker compose up --build
```

Docker Compose starts the application services:

- React frontend
- Express backend
- PostgreSQL database

### 4. Open the Local Application

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API Health | http://localhost:4000/api/health |

### 5. Run Without Docker

First, configure a running PostgreSQL database and the backend environment variables.

**Start the backend:**

```bash
cd backend
npm install
npm run dev
```

**Start the frontend in another terminal:**

```bash
cd frontend
npm install
npm run dev
```

## 🔌 API Endpoints

All endpoints are available under `/api`.

Authentication uses JWT tokens through the `Authorization: Bearer <token>` header for protected routes.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a student or professor |
| POST | `/auth/login` | Public | Authenticate user |
| GET | `/auth/me` | Authenticated | Get current user |
| GET | `/groups/mine` | Student | Get own group and members |
| POST | `/groups` | Student | Create a group |
| POST | `/groups/:id/members` | Student | Add a group member |
| DELETE | `/groups/:id/members/:userId` | Student | Remove a group member |
| GET | `/groups` | Professor | View all groups |
| GET | `/assignments` | Authenticated | View relevant assignments |
| POST | `/assignments` | Professor | Create an assignment |
| PUT | `/assignments/:id` | Professor | Edit an assignment |
| GET | `/assignments/:id/status` | Professor | View submission status |
| POST | `/assignments/:id/confirm` | Student | Confirm group submission |
| GET | `/analytics` | Professor | View dashboard analytics |

## 🚀 Live Deployment

The application is deployed using the following services:

- **Frontend:** Vercel
- **Backend:** Render Docker Web Service
- **Database:** Render Managed PostgreSQL

### Live Links

- [Open Live Application](https://joineazy-student-group-assignment-ten.vercel.app)
- [Backend API Health Check](https://joineazy-backend-90ug.onrender.com/api/health)
- [GitHub Source Code](https://github.com/TANIYADHIMAN008/joineazy-student-group-assignment)

Note: The free hosting plans may cause the backend to take some time to respond after inactivity. The free Render database also has an expiry period.

## 📸 Application Screenshots

The project demo includes the following application screens:

1. Student login and registration.
2. Student dashboard.
3. Group creation.
4. Group member management.
5. Assignment listing.
6. Two-step submission confirmation.
7. Group progress tracking.
8. Professor dashboard.
9. Assignment creation and editing.
10. Group-wise and student-wise submission status.
11. Live Vercel deployment.

For the complete walkthrough, watch the [Joineazy Project Demo Video](https://drive.google.com/file/d/1z54vjo05wMB40MDyA_-B5M_TWPT8AZlg/view?usp=sharing).

## 🎯 Key Design Decisions

- **Role-based access:** Students and professors have separate dashboards and permissions.
- **Group-level submission:** One confirmation represents the group's submission, while the application records which member confirmed it.
- **Group membership integrity:** Database constraints help prevent a student from joining multiple groups.
- **Two-step confirmation:** Students explicitly confirm that their group has submitted an assignment.
- **Assignment targeting:** Professors can distribute assignments to all students or selected groups.
- **Backend authorization:** Protected routes enforce user roles and access permissions.
- **Environment-based configuration:** Sensitive configuration is kept outside source code.

## 🔮 Future Improvements

- Email notifications for new assignments and upcoming deadlines.
- Assignment file uploads.
- More detailed student activity reports.
- Automated testing using Jest and Supertest.
- Improved analytics and reporting.
- Integration with cloud storage providers.

## 👩‍💻 Author

**Taniya Dhiman**

Full Stack Developer | B.Sc. Computer Science

- [GitHub Profile](https://github.com/TANIYADHIMAN008)
- [Joineazy Repository](https://github.com/TANIYADHIMAN008/joineazy-student-group-assignment)

---

**Joineazy – Submit together. Track together.**

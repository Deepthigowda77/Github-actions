<<<<<<< HEAD
# Student Attendance Management System

A full-stack practice project using React, CSS, JavaScript, Node.js, Express and PostgreSQL.

## Features

- Add, edit, search and delete students
- Mark students Present or Absent for today's date
- Attendance summary cards
- PostgreSQL persistence
- Express REST API
- Automated backend tests and React production build
- GitHub Actions CI/CD workflow
- Render Blueprint configuration

## Requirements

- Node.js 20+
- npm
- PostgreSQL
- Git and a GitHub account

## Run locally

### 1. Create a PostgreSQL database

Create a database named `attendance` in PostgreSQL.

### 2. Configure environment variables

Copy `.env.example` to `.env` and update `DATABASE_URL` with your local PostgreSQL username and password.

This starter does not automatically load `.env` files. In PowerShell, set the variable before starting the backend:

```powershell
$env:DATABASE_URL="postgres://postgres:YOUR_PASSWORD@localhost:5432/attendance"
```

### 3. Install dependencies

From the project root:

```bash
npm install
npm install --prefix frontend
```

### 4. Start the backend

```bash
npm start
```

The API runs on `http://localhost:5000`. It creates the required database tables automatically.

### 5. Start the React frontend

Open a second terminal:

```bash
npm run dev --prefix frontend
```

Open the Vite URL printed in the terminal (usually `http://localhost:5173`).

## Test and build

From the project root:

```bash
npm test
npm run build
```

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | API health check |
| GET | `/api/students` | List students with today's attendance |
| POST | `/api/students` | Add a student |
| PUT | `/api/students/:id` | Edit a student |
| DELETE | `/api/students/:id` | Delete a student |
| PUT | `/api/students/:id/attendance` | Mark Present or Absent today |

## GitHub Actions

Workflow file: `.github/workflows/ci-cd.yml`

For pushes to `main` and pull requests targeting `main`, GitHub Actions:
1. Checks out the repository.
2. Sets up Node.js 20.
3. Installs backend and frontend dependencies.
4. Runs backend tests.
5. Builds the React frontend.

For a push to `main`, after tests and build pass, the deploy job triggers Render using a deploy hook.

## Deploy to Render

1. Push the project to a GitHub repository.
2. In Render, create a new Blueprint and select the repository. Render reads `render.yaml`.
3. Create the PostgreSQL database and web service from the Blueprint.
4. Wait for the first deployment to complete.
5. In the Render web service settings, create/copy its Deploy Hook URL.
6. In GitHub, open repository Settings → Secrets and variables → Actions → New repository secret.
7. Name it `RENDER_DEPLOY_HOOK_URL` and paste the Render Deploy Hook URL as its value.
8. Push a new commit to `main`. GitHub Actions will run tests and build, then trigger the Render deployment.

Keep the deploy hook URL private. Never commit it to Git.

## Notes

- Attendance is recorded against the server's PostgreSQL `CURRENT_DATE`.
- The summary cards calculate the attendance rate from students marked today.
- Render free-tier availability and database retention limits can change; check the current plan details before deploying.
- This is a learning project, not a production-ready school information system. Add authentication, authorization, input rate limits, audit logs and backups before using real student data.
=======
# Github-actions
>>>>>>> 3a33c8a48dd7820d8005d54ebeddc2479afe44ed

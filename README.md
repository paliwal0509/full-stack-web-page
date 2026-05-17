# Team Task Manager

A full-stack task management app for teams with role-based access control.

## Features

- Authentication: signup / login with JWT
- Project and team management: create projects, invite members, manage admin/member roles
- Task creation: create tasks with due dates, assign tasks to team members
- Task tracking: update task status and reassign tasks
- Dashboard: project summaries, task status view, overdue task count
- REST API backend + React frontend

## Local Setup

### Install

1. `npm install`
2. `cd backend`
3. copy `.env.example` to `.env`
4. `npx prisma generate`
5. `npx prisma db push`

### Development

From the root directory, run either:

- `npm run dev:backend`
- `npm run dev:frontend`

### Production Build

From the root directory:

- `npm run build`
- `npm start`

## Deployment

The repository includes a root `package.json` and a production-ready backend that can serve the frontend build from `frontend/dist`.

Railway deployment steps:

1. Set `DATABASE_URL` and `JWT_SECRET` env vars.
2. Run root `npm install`.
3. Build the frontend with `npm run build`.
4. Start the backend with `npm start`.

## Live Demo

Add your live Railway URL here once deployed.

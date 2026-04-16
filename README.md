# Student Management System

Production-grade student management system built as a TypeScript monorepo with a React admin dashboard, an Express API, PostgreSQL persistence, Cloudinary photo uploads, and deployment-ready configuration for Vercel and Railway.

## Overview

This project provides an admin-only workflow for managing student records. Staff can log in, create and update student profiles, upload student photos, search and filter records, and soft-delete students without losing historical data.

## Features

- Admin session authentication with CSRF protection
- PostgreSQL-backed student records with Prisma
- Admission number generation in the format `PUYYYY-0001`
- Student create, read, update, delete, search, filter, sort, and pagination
- Optional student photo upload to Cloudinary
- Soft delete support
- Shared Zod schemas between frontend and backend
- CI-ready lint, typecheck, test, and build scripts
- Deployment config for Vercel and Railway

## Tech Stack

- Frontend: React, Vite, TypeScript, React Router, TanStack Query, React Hook Form, Zod, Tailwind CSS
- Backend: Node.js, Express 5, TypeScript, Prisma, PostgreSQL, Pino, Helmet, session auth
- Shared package: Zod schemas and shared TypeScript contracts
- Storage: Cloudinary
- Deployment: Vercel for web, Railway for API

## Monorepo Structure

```text
apps/
  api/        Express API, Prisma schema, seed script, tests
  web/        React admin dashboard
packages/
  shared/     Shared Zod schemas and TypeScript types
```

## Local Development

### Prerequisites

- Node.js 20+
- npm 11+
- Docker Desktop or a local PostgreSQL instance

### 1. Install dependencies

```bash
npm install
```

### 2. Start PostgreSQL

```bash
docker compose up -d
```

### 3. Create environment file

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

### 4. Run Prisma setup

```bash
npm run db:generate
npm run db:migrate
npm run db:seed
```

### 5. Start the app

```bash
npm run dev
```

Default local URLs:

- Web: `http://localhost:5173`
- API: `http://localhost:4000`

## Environment Variables

The project expects a repo-root `.env` file. Use `.env.example` as the base.

Required backend values:

- `DATABASE_URL`
- `DIRECT_URL`
- `CLIENT_ORIGIN`
- `SESSION_SECRET`
- `SESSION_COOKIE_NAME`
- `CSRF_SECRET`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`

Optional but required for photo uploads:

- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

Frontend value:

- `VITE_API_BASE_URL`

## Available Scripts

From the repo root:

```bash
npm run dev
npm run build
npm run lint
npm run typecheck
npm test
npm run db:generate
npm run db:migrate
npm run db:deploy
npm run db:seed
```

## API Endpoints

### Auth

- `POST /auth/login`
- `POST /auth/logout`
- `GET /auth/me`
- `GET /auth/csrf-token`

### Students

- `GET /students`
- `GET /students/:id`
- `POST /students`
- `PUT /students/:id`
- `DELETE /students/:id`

## Deployment

### Vercel

- Uses `vercel.json`
- Builds the shared package and the web app
- Requires `VITE_API_BASE_URL`

### Railway

- Uses `railway.json`
- Builds the shared package and the API
- Runs Prisma deploy and seed before startup
- Exposes a health endpoint at `/health`

## Quality Checks

This repo includes:

- ESLint
- TypeScript type-checking
- Vitest tests for shared logic, backend services, routes, and frontend components
- GitHub Actions CI workflow

## Notes

- Student deletes are soft deletes
- Session cookies use secure cross-origin settings in production
- Cloudinary is optional for local development, but required if you want real photo uploads

## License

This project is provided as-is for learning, portfolio, or internal-use scenarios unless you add a separate license file.

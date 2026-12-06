<p align="center">
  <img width="231" height="89" alt="logo-light" src="https://github.com/user-attachments/assets/acdaa293-c80c-439b-b483-7fa8d254e516" />
</p>

<p align="center">
  <img src="https://deploy-badge.vercel.app/vercel/copilotbyumurava" alt="Vercel Deploy"></img>
  &nbsp; &nbsp;
  <img src="https://img.shields.io/badge/Render-Deploying-blue?logo=render&style=for-the-badge" alt="Render Deploy"></img>
</p>

---

# Copilot by Umurava

> An AI recruiter that explains, compares, and guides hiring decisions.

<img width="1902" height="869" alt="Copilot by Umurava admin dashboard" src="https://github.com/user-attachments/assets/a98cfdd8-3556-418b-a4b5-7b1b1f05bd9a" />

## Overview

Copilot by Umurava is a two-sided hiring platform:

- **Admin dashboard** (`/admin`) — publish jobs, configure screening weights, run AI screening over applicants, CSV/Excel uploads or the talent pool, compare candidates, and move them through interviews and contracts.
- **Talent dashboard** (`/dashboard`) — build a structured profile, browse jobs, apply, and track application status.

AI is used as decision **support**, not an automatic filter. Every screening result stores a rank, a 0–100 match score, a confidence level, strengths, gaps, reasoning, and a recommendation band so a recruiter can audit why one candidate outranks another.

**Demo video:** https://www.youtube.com/shorts/vDfTbBMQCcI

Architecture, data model, AI prompts and known limitations are documented in [`docs/system-and-ai-workflow.html`](docs/system-and-ai-workflow.html) (PDF alongside it).

## Features

- AI screening over three candidate sources: applications, CSV/Excel import, and the talent pool
- Two-stage pipeline (score, then rank) with Gemini as primary provider and Groq as fallback
- Weighted job criteria (skills / experience / education) and explainable per-candidate results
- Candidate comparison, shortlisting, interview scheduling, contract generation and email delivery
- Resume parsing (PDF) into structured profile data
- Job and application management, exported reports, guided onboarding tours
- Google OAuth and email/password authentication with JWT sessions
- Responsive public site: landing page, guide, help docs, advice, terms, privacy

## Tech Stack

### Frontend

- **Framework:** Next.js 16 (App Router), React 19, TypeScript 5
- **Styling/UI:** Tailwind CSS 4, shadcn/Base UI, Phantom UI, Lucide icons
- **State/data:** Redux Toolkit, TanStack React Query, React Hook Form
- **Editor/charts:** Tiptap, Recharts
- **Files/PDF/Excel:** UploadThing, jsPDF + AutoTable, xlsx-js-style
- **UX:** react-joyride onboarding, react-hot-toast, NProgress
- **Auth:** Google OAuth (`@react-oauth/google`) with JWT

### Backend

- **Runtime/framework:** Node.js, Express 5, TypeScript
- **Database:** MongoDB + Mongoose
- **AI:** `@google/genai` (Gemini/Gemma) with `groq-sdk` fallback
- **Auth/security:** Passport Google OAuth 2.0, JWT, bcrypt, Helmet, CORS
- **Uploads/parsing:** Multer, `pdf-parse`, `csv-parser`, `xlsx`, UploadThing
- **Email:** Nodemailer over SMTP
- **Docs:** Swagger UI at `/docs`

## Project Structure

```text
copilot-by-umurava/
├── frontend/
│   ├── app/                      # routes: /, /admin/*, /dashboard/*, public pages
│   │   └── components/           # admin wizard, screening steps, dashboard UI
│   ├── components/ui/            # shared UI primitives
│   ├── lib/                      # api client, auth cookies, Redux store, uploadthing
│   ├── middleware.ts             # /admin and /dashboard route protection
│   └── public/                   # images, logos, notification sounds
├── backend/
│   ├── src/
│   │   ├── config/               # env, Mongo connection, Gemini setup
│   │   ├── controllers/          # request handlers and screening orchestration
│   │   ├── middleware/           # JWT authentication / role checks
│   │   ├── models/               # Mongoose schemas
│   │   ├── routers/              # feature routers mounted under /api/v1
│   │   ├── services/             # AI, resume/CSV parsing, email, auth
│   │   ├── types/                # shared TypeScript types
│   │   ├── server.ts             # Express app, CORS, Helmet, Swagger, UploadThing
│   │   └── index.ts              # server entry point
│   └── dist/                     # compiled output (npm run build)
└── docs/                         # architecture and AI workflow write-up
```

## Getting Started

### Prerequisites

- Node.js 20+
- MongoDB (local or Atlas)
- Google Cloud project with OAuth credentials and a Gemini API key
- Groq API key (optional, used as fallback provider)
- UploadThing project (optional, for CV/avatar uploads)

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env    # then fill in the values
npm run dev             # http://localhost:5000
```

API base path: `http://localhost:5000/api/v1` · Swagger UI: `http://localhost:5000/docs`

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:8080
```

## Environment Variables

### Backend (`backend/.env`)

| Variable | Required | Notes |
| --- | --- | --- |
| `PORT` | yes | API port, e.g. `5000` |
| `MONGO_URI` | yes | MongoDB connection string |
| `JWT_SECRET` | yes | Signing secret for access tokens |
| `JWT_EXPIRES_IN` | no | Defaults to `7d` (tokens are currently issued for 24h) |
| `GEMINI_API_KEY` | yes | Primary AI provider |
| `GEMINI_MODEL` | no | Gemini/Gemma model id |
| `GROQ_API_KEY` | no | Fallback / selectable provider |
| `GROQ_MODEL` | no | Defaults to `llama-4-scout` |
| `GOOGLE_CLIENT_ID` | yes for Google login | OAuth client id |
| `GOOGLE_CLIENT_SECRET` | yes for Google login | OAuth client secret |
| `GOOGLE_CALLBACK_URL` | yes for Google login | e.g. `http://localhost:5000/api/v1/auth/google/callback` |
| `FRONTEND_URL` | yes | Used for OAuth error redirects |
| `ENABLE_EMAILS` | no | Set truthy to send application/interview/contract emails |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` | for email | SMTP credentials |
| `UPLOADTHING_TOKEN` | for uploads | UploadThing v7 app token |
| `SCREENING_AI_CONCURRENCY` | no | Defaults to `10` |
| `SCREENING_AI_RETRIES` | no | Defaults to `2` |
| `SCREENING_AI_TOP_K` | no | Defaults to `0` (all candidates) |

### Frontend (`frontend/.env.local`)

| Variable | Required | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_API_BASE_URL` | yes | Include the version prefix, e.g. `http://localhost:5000/api/v1` |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | yes for Google login | Must match the backend client |
| `NEXT_PUBLIC_SLOW_REQUEST_THRESHOLD_MS` | no | Slow-request dialog threshold (default `6000`) |

The UploadThing endpoint is derived from `NEXT_PUBLIC_API_BASE_URL` (`<origin>/api/uploadthing`), so no separate upload URL is needed.

## Available Scripts

### Backend

```bash
npm run dev      # nodemon + ts-node
npm run build    # compile TypeScript to dist/
npm start        # run dist/index.js
npm run swagger  # regenerate src/swagger-output.json
```

### Frontend

```bash
npm run dev      # Next.js dev server on port 8080
npm run build    # production build
npm start        # production server
npm run lint     # ESLint
```

## Deployment

- **Frontend:** Vercel — set `NEXT_PUBLIC_API_BASE_URL` to the deployed API, including `/api/v1`.
- **Backend:** Render — build with `npm run build`, start with `npm start`, and set every variable above.
- **Database:** MongoDB Atlas.
- **Uploads:** UploadThing; allow the deployed frontend origin.
- **OAuth:** add the deployed callback URL to the Google Cloud console and set `GOOGLE_CALLBACK_URL` to match it.

## Documentation

- [`backend/ReadMe.md`](backend/ReadMe.md) — API surface, auth and data layer
- [`frontend/README.md`](frontend/README.md) — routes, components and frontend conventions
- [`docs/system-and-ai-workflow.html`](docs/system-and-ai-workflow.html) — full architecture and AI design write-up

## Contact

Open an issue on GitHub for questions or support.

---

**Built with ❤️ by Code01**

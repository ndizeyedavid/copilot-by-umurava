# Backend — Copilot by Umurava

Express 5 + TypeScript API for the Copilot by Umurava recruitment platform. It handles authentication, jobs, talent profiles, applications, AI screening, the hiring pipeline, file processing and email delivery.

## Overview

The API is mounted at `/api/v1`. Every feature router lives in `src/routers` and delegates to a controller, which owns validation, ownership checks and database access. AI, parsing, email and auth logic live in `src/services`. Persistence uses Mongoose models.

AI screening is two-stage:

1. **Score** — each candidate is evaluated against the job requirements and returned as strict JSON.
2. **Rank** — the scored set is ordered and enriched with comparison notes and an overall summary.

Gemini is the primary provider (`@google/genai`); Groq is available as a fallback and as an explicitly selectable provider. Screening calls are bounded by `SCREENING_AI_CONCURRENCY`, retried with backoff, and degrade to score-based ranking instead of failing the whole run.

## Tech Stack

- Node.js, Express 5, TypeScript (CommonJS build to `dist/`)
- MongoDB + Mongoose
- Passport Google OAuth 2.0, JWT access tokens, bcrypt
- `@google/genai` (Gemini/Gemma) and `groq-sdk`
- Multer, `pdf-parse`, `csv-parser`, `xlsx`
- Nodemailer (SMTP), UploadThing, Helmet, CORS, Morgan
- Swagger UI (`/docs`) generated with `swagger-autogen`

## Project Structure

```text
backend/
├── src/
│   ├── config/          # env.ts, dbConnect.ts, gemini.setup.ts
│   ├── controllers/     # auth, jobs, talents, screening, external-screening, applications,
│   │                    # email, sessions, users, umurava pool, health
│   ├── middleware/      # authenticateToken / requireRole / requireAuth
│   ├── models/          # user, talents, jobs, application, screening,
│   │                    # external-screening, session
│   ├── routers/         # feature routers, composed in routers/index.ts
│   ├── services/        # auth, email, gemini, external-screening/*, screening orchestration
│   ├── types/           # request/model/AI types and module declarations
│   ├── uploadthing.ts   # CV + profile-picture upload router
│   ├── swagger.ts       # Swagger document generation
│   ├── server.ts        # Express app wiring
│   └── index.ts         # listener
└── dist/                # compiled JavaScript (generated)
```

## Authentication

- **Google OAuth:** `GET /auth/google?role=admin|talent` redirects to Google; `/auth/google/callback` exchanges the code, upserts the user and issues a JWT. Google One Tap is supported through `POST /auth/google/one-tap`.
- **Email/password:** `POST /auth/register/local` and `POST /auth/login/local`.
- **Tokens:** short-lived access tokens returned in the response body. The frontend stores the token in `localStorage` and sends `Authorization: Bearer <accessToken>` on every request. A copy is written to an `accessToken` cookie so the Next.js edge middleware can gate `/admin` and `/dashboard`.
- **Roles:** `admin` and `talent`. Middleware exposes `authenticateToken`, `requireAuth` and `requireRole([...])`.

## API Endpoints

All paths below are relative to `/api/v1`.

### Auth

| Method | Path | Auth |
| --- | --- | --- |
| GET | `/auth/google` | public — accepts `?role=admin\|talent` |
| GET | `/auth/google/callback` | public |
| POST | `/auth/google/one-tap` | public |
| POST | `/auth/google/link/one-tap` | bearer |
| POST | `/auth/register/google` | public |
| POST | `/auth/register/local` | public |
| POST | `/auth/login/local` | public |
| GET | `/auth/me` | bearer |
| POST | `/auth/refresh` | bearer |
| POST | `/auth/logout` | bearer |
| PUT | `/auth/profile` | bearer |
| PUT | `/auth/password` | bearer |

### Jobs

`GET /jobs`, `GET /jobs/:jobId`, `POST /jobs`, `PUT /jobs/:jobId`, `DELETE /jobs/:jobId`

Screening weights (`skills`, `experience`, `education`) are stored as decimals (0–1); the UI converts them to percentages.

### Talents

`GET /talents`, `GET /talents/:talentId`, `POST /talents`, `PUT /talents/:talentId`, `DELETE /talents/:talentId`

Authenticated talent routes:

- `GET /talents/me`
- `GET /talents/check-completion`
- `POST /talents/parse-resume` (multipart PDF)

### Screening

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/screening` | all screening runs |
| GET | `/screening/job/:jobId` | screening history for a job |
| GET | `/screening/:screeningId` | one screening |
| POST | `/screening/ai/:jobId` | screen job applicants with Gemini |
| POST | `/screening/ai-groq/:jobId` | same, Groq only |
| POST | `/screening/import/umurava` | upsert the talent pool, then screen |
| POST | `/screening/import/umurava-groq` | same, Groq only |
| PUT | `/screening/:screeningId` | persist pipeline state |
| DELETE | `/screening/:screeningId` | delete a run |
| POST | `/screening/:screeningId/interview-email` | send interview invitations |
| POST | `/screening/:screeningId/contract-email` | send contracts |

### External screening (CSV/Excel)

- `POST /external-screening/upload` — `multipart/form-data` field `file`; responds `202 Accepted`
- `POST /external-screening/upload-groq` — Groq variant
- `GET /external-screening/results/:screeningId` — status, counts and top candidates (poll while processing)
- `GET /external-screening/results/:screeningId/detailed` — full result set
- `GET /external-screening/job/:jobId` — runs for a job

### Applications

`GET /applications`, `GET /applications/:id`, `GET /applications/job/:jobId`, `GET /applications/talent/:talentId`, `POST /applications`, `PUT /applications/:id/status`, `DELETE /applications/:id`

### Sessions and user settings

- `GET /sessions`, `DELETE /sessions/:sessionId` (bearer)
- `GET /users/sessions`, `POST /users/sessions/:sessionId/revoke`
- `PUT /users/password`, `PUT /users/notifications`, `PUT /users/2fa`, `DELETE /users`

### Email, pool and health

- `POST /email/send/:screeningId`, `POST /email/preview`
- `GET /umurava/talents/dummy` — simulated talent-pool source
- `GET /health`

## Environment Variables

Copy `.env.example` to `.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/copilot-umurava

JWT_SECRET=replace-me
JWT_EXPIRES_IN=7d

GEMINI_API_KEY=
GEMINI_MODEL=
GROQ_API_KEY=
GROQ_MODEL=llama-4-scout

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_CALLBACK_URL=http://localhost:5000/api/v1/auth/google/callback
FRONTEND_URL=http://localhost:8080

ENABLE_EMAILS=false
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
EMAIL_FROM=

UPLOADTHING_TOKEN=

SCREENING_AI_CONCURRENCY=10
SCREENING_AI_RETRIES=2
SCREENING_AI_TOP_K=0
```

## Running

```bash
npm install
cp .env.example .env
npm run dev        # nodemon + ts-node on PORT (default 5000)
```

Swagger UI: `http://localhost:5000/docs`

## Scripts

```bash
npm run dev      # development server with reload
npm run build    # tsc -> dist/
npm start        # node dist/index.js
npm run swagger  # regenerate src/swagger-output.json from routers
```

There is currently no seed script; jobs and talents are created through the API or uploaded from CSV/Excel.

## Deployment (Render)

- Build command: `npm run build`
- Start command: `npm start`
- Set every environment variable above, with `GOOGLE_CALLBACK_URL` pointing at the deployed API.
- Use MongoDB Atlas and set `FRONTEND_URL` to the deployed frontend origin for OAuth redirects.

## Known Gaps

- Job mutations, screening, external imports, email and application mutations require a bearer token (admin-only where noted). Read-only job and application lookups remain public for the landing page and job browsing.
- Swagger's host is generated for local development; production docs are served but not rewritten per deployment.
- External sub-scores (skills/experience/education match) are derived from the overall score rather than measured independently.

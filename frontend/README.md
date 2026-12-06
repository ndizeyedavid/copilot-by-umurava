# Frontend — Copilot by Umurava

Next.js App Router frontend for the Copilot by Umurava recruitment platform. It serves the public marketing site, the admin hiring dashboard (`/admin`) and the talent dashboard (`/dashboard`).

## Tech Stack

- **Next.js 16** (App Router), **React 19**, **TypeScript 5**
- **Tailwind CSS 4**, shadcn/Base UI, Phantom UI, Lucide / React Icons
- **Redux Toolkit** for auth state, **TanStack React Query** for server state
- **React Hook Form**, Tiptap rich-text editor, Recharts
- **UploadThing** for CVs and profile pictures
- **jsPDF + AutoTable**, **xlsx-js-style** for contract and report exports
- **react-joyride** onboarding tours, react-hot-toast, NProgress
- **Google OAuth** via `@react-oauth/google`

## Key Features

### Admin (`/admin`)

- Dashboard KPIs and recent applications
- Job creation/editing with screening weights and rich descriptions
- Screening wizard: source selection, provider selection, weighted criteria, processing,
  results, shortlist, interview emails, interview tracking, contract generation and contract email
- Candidate comparison and talent-pool browsing
- CSV/Excel export

### Talent (`/dashboard`)

- Structured profile: user details, bio, skills, languages, experience, certificates, socials, CV
- Profile completion tracking and CV upload/parsing
- Job discovery and application tracking
- Calendar of deadlines and settings (sessions, password, Google linking)

### Public site

Landing page, guide, help docs, advice, terms, privacy policy, product updates and contact page.

## Project Structure

```text
frontend/
├── app/
│   ├── admin/                  # admin routes (dashboard, jobs, screening, applications,
│   │                           # candidates, profile, settings)
│   ├── dashboard/              # talent routes (profile, jobs, applications, calendar,
│   │                           # settings, auth/login, auth/register)
│   ├── components/             # landing sections, headers/footers, admin + dashboard UI,
│   │                           # shared SafeHtml, ProgressBar, notifications
│   ├── guide/ help-docs/ advice/ terms/ privacy-policy/ updates/ contact-us/
│   ├── layout.tsx              # root layout, providers, fonts, analytics
│   └── page.tsx                # landing page
├── components/ui/              # shared UI primitives
├── lib/
│   ├── api/client.ts           # axios instance, base URL, bearer token, slow-request events
│   ├── auth/cookies.ts         # accessToken / role cookies used by middleware
│   ├── store/                  # Redux auth slice and store
│   └── uploadthing.ts          # UploadThing button/dropzone bound to the API origin
├── middleware.ts               # protects /admin and /dashboard by cookie + JWT role
└── public/                     # logos, illustrations, sounds
```

## Getting Started

```bash
npm install
cp .env.example .env.local
npm run dev        # http://localhost:8080
```

The backend must be running (default `http://localhost:5000`) and CORS is open server-side.

## Environment Variables

```env
# Required — include the version prefix
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api/v1

# Required for Google sign-in — same client as the backend
NEXT_PUBLIC_GOOGLE_CLIENT_ID=

# Optional — slow backend dialog threshold in milliseconds
NEXT_PUBLIC_SLOW_REQUEST_THRESHOLD_MS=6000
```

`lib/uploadthing.ts` derives the UploadThing endpoint from `NEXT_PUBLIC_API_BASE_URL`
(`<origin>/api/uploadthing`); there is no separate upload URL variable.

## Scripts

```bash
npm run dev      # Next.js dev server on port 8080
npm run build    # production build
npm start        # production server
npm run lint     # ESLint
```

## Auth and Route Protection

1. Login (`/dashboard/auth/login`) posts to `/auth/login/local` or Google One Tap to
   `/auth/google/one-tap`.
2. The response `accessToken` is stored in `localStorage` (attached as
   `Authorization: Bearer <token>` by the axios client) and mirrored into an `accessToken`
   cookie with the user's `role`.
3. `middleware.ts` decodes the cookie payload and redirects unauthenticated users to the
   login page; admins are kept out of `/dashboard` and talents out of `/admin`.
4. Server errors are surfaced through react-hot-toast; slow requests trigger a modal.

## Notes

- The public pages are static and do not require the backend, except the featured jobs section.
- CV and avatar uploads require an authenticated `talent` session because the UploadThing
  middleware checks the bearer token.
- Redux holds the current user; React Query owns fetched server data and cache invalidation.

# JobTrack AI

AI-powered Job Application Intelligence Dashboard. Connects to Gmail via Google OAuth, automatically scans job application emails, classifies them with AI, and displays everything in a premium dark-mode dashboard.

## Features

- **Google OAuth** — Secure sign-in with Gmail read access
- **Gmail Sync** — Automatic scanning of job-related emails (12-month window)
- **AI Classification** — OpenAI-powered email categorization and structured data extraction
- **Dashboard** — KPI cards, charts, and recent applications table
- **Applications** — Filterable table by company, status, applied date, and resume
- **Application Detail** — Email timeline, AI summary, status badges, resume assignment
- **Resume Management** — Upload PDF/Word resumes and assign per application
- **Scheduled Sync** — Cron endpoint for periodic refresh
- **Pub/Sub Ready** — Webhook architecture for Gmail push notifications
- **Mobile Responsive** — Sidebar on desktop, bottom nav on mobile

## Tech Stack

- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS v4 + shadcn/ui
- Prisma + PostgreSQL
- NextAuth.js v5 (Google OAuth)
- Gmail API + OpenAI API
- Recharts

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Fill in your credentials:

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `NEXTAUTH_SECRET` | Random secret (`openssl rand -base64 32`) |
| `TOKEN_ENCRYPTION_KEY` | Min 32 chars for encrypting Gmail tokens at rest |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | From [Google Cloud Console](https://console.cloud.google.com) |
| `OPENAI_API_KEY` | From [OpenAI Platform](https://platform.openai.com) |
| `CRON_SECRET` | Optional — protects scheduled sync endpoint |
| `GMAIL_PUBSUB_TOPIC` | Optional — for Gmail push notifications |

**Google Cloud setup:**
1. Enable the Gmail API
2. Create OAuth 2.0 credentials (Web application)
3. Add redirect URI: `http://localhost:3000/api/auth/callback/google`
4. Add test users if the app is in testing mode

### 3. Set up database

```bash
npx prisma generate
npx prisma db push
```

### 4. Run development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), sign in with Google, then go to **Settings** to connect Gmail and run your first sync.

## Project Structure

```
src/
├── app/
│   ├── (dashboard)/          # Protected dashboard routes
│   │   ├── dashboard/        # Overview with KPIs and charts
│   │   ├── applications/     # List + detail pages
│   │   ├── resumes/          # Resume upload & management
│   │   └── settings/         # Gmail connection & sync
│   ├── api/
│   │   ├── auth/             # NextAuth handlers
│   │   ├── gmail/            # Connect, sync, webhook
│   │   ├── applications/     # Application CRUD
│   │   ├── resumes/          # Resume upload
│   │   └── cron/sync/        # Scheduled refresh
│   └── login/                # Google OAuth login
├── components/
│   ├── ui/                   # shadcn/ui primitives
│   ├── layout/               # Sidebar, top bar, shell
│   ├── dashboard/            # KPI cards, charts, tables
│   └── applications/         # Timeline, AI summary
├── services/
│   ├── gmail/                # Fetch, sync, client, connect
│   ├── ai/                   # OpenAI classification
│   └── applications/         # Aggregation & stats
└── lib/
    ├── auth.ts               # NextAuth configuration
    ├── crypto.ts             # Token encryption
    └── db.ts                 # Prisma client
```

## Gmail Sync

**Search query used:**
```
subject:(application OR interview OR assessment OR rejection OR recruiter)
OR from:(workday OR greenhouse OR lever OR icims OR successfactors)
newer_than:12m
```

- **Initial sync**: Settings → "Run Full Sync" or POST `/api/gmail/sync`
- **Scheduled refresh**: Cron job hitting `GET /api/cron/sync` with `Authorization: Bearer $CRON_SECRET`
- **Push notifications**: Set `GMAIL_PUBSUB_TOPIC` and point Pub/Sub subscription to `POST /api/gmail/webhook`

## Security

- Gmail OAuth tokens encrypted at rest with AES-256-GCM (`TOKEN_ENCRYPTION_KEY`)
- Tokens stored server-side in PostgreSQL — never sent to the browser
- Scoped to `gmail.readonly` access only
- All API routes require authenticated session
- Cron endpoint protected by `CRON_SECRET`

## Email Classifications

| Classification | Description |
|----------------|-------------|
| Application Confirmation | Automated post-apply confirmation |
| Rejection | Not moving forward |
| Assessment | Coding tests, take-homes |
| Interview | Interview invitations |
| Recruiter Positive Reply | Positive human recruiter responses |
| Offer | Job offers |
| Follow-up Required | Action needed from candidate |
| Not Relevant | Unrelated emails |

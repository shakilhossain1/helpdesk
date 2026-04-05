# Helpdesk — Project Memory

## What This Project Is

An AI-powered ticket management system for handling student support emails. The system auto-classifies, summarizes, and suggests replies for incoming tickets using Claude. Agents review and send replies; the admin manages agent accounts.

## Monorepo Structure

```
helpdesk/
├── client/          # React + TypeScript + Vite + Tailwind (port 5173)
└── server/          # Express + TypeScript + Bun (port 3000)
```

Run both with `bun dev` from the root. Vite proxies all `/api/*` requests to `http://localhost:3000`.

## Key Conventions

- All server routes are prefixed with `/api` (e.g. `/api/health`, `/api/auth/login`)
- Sessions are stored in PostgreSQL via `connect-pg-simple` — no JWTs
- Prisma schema lives in `server/prisma/schema.prisma`
- The seed script (`server/prisma/seed.ts`) creates the admin user on first run via `bun db:seed`
- Environment variables go in `server/.env` (copy from `server/.env.example`)
- Bun runs TypeScript directly — no compilation step needed for dev

## Domain Model

**Ticket statuses:** `OPEN` → `RESOLVED` → `CLOSED`

**Ticket categories:** `GENERAL_QUESTION`, `TECHNICAL_QUESTION`, `REFUND_REQUEST`

**User roles:**
- `ADMIN` — seeded at deployment; manages agents
- `AGENT` — created by admin; handles tickets

## Database

- PostgreSQL + Prisma ORM
- Session table is created automatically by `connect-pg-simple` (not in Prisma schema)
- Prisma models: `User`, `Ticket`, `KnowledgeBase`

## AI

- Claude API (`claude-sonnet-4-6`) via Anthropic Node.js SDK
- Used for: ticket classification, AI summaries, suggested replies
- Knowledge base is a simple `KnowledgeBase` DB table (title + content)

## Implementation Phases

See `implementation-plan.md` for the full task breakdown. Phases:
1. Project setup ✅
2. Authentication
3. Ticket management (core)
4. User management
5. AI features
6. Email ingestion & sending
7. Dashboard
8. Polish & hardening

## Environment Variables (server/.env)

```
DATABASE_URL        PostgreSQL connection string
SESSION_SECRET      Long random string for signing session cookies
CLIENT_URL          Frontend origin for CORS (default: http://localhost:5173)
PORT                Server port (default: 3000)
ADMIN_EMAIL         Email for the seeded admin user
ADMIN_PASSWORD      Password for the seeded admin user
ANTHROPIC_API_KEY   Claude API key
```

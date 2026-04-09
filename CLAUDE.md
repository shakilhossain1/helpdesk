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
- Prisma schema lives in `server/prisma/schema.prisma`
- The seed script (`server/prisma/seed.ts`) creates the admin user on first run via `bun db:seed`
- Environment variables go in `server/.env` (copy from `server/.env.example`)
- Bun runs TypeScript directly — no compilation step needed for dev

## Frontend UI

- **shadcn/ui v4** with default theme, built on Base UI (`@base-ui/react`) primitives
- Components live in `client/src/components/ui/` — add new ones via `npx shadcn@latest add <component>`
- Path alias: `@/` maps to `client/src/`
- Use theme tokens (`bg-muted`, `text-destructive`, etc.) instead of hardcoded Tailwind colors
- Auth client uses `better-auth` with admin plugin (`client/src/lib/auth-client.ts`)
- Forms use React Hook Form + Zod for validation
- Data fetching uses **Axios** + **TanStack React Query** (`@tanstack/react-query`) — do not use `fetch` or raw `useEffect` for API calls

## Domain Model

**Ticket statuses:** `OPEN` → `RESOLVED` → `CLOSED`

**Ticket categories:** `GENERAL_QUESTION`, `TECHNICAL_QUESTION`, `REFUND_REQUEST`

**User roles:**
- `ADMIN` — seeded at deployment; manages agents
- `AGENT` — created by admin; handles tickets

## Authentication

- **better-auth** (v1.5.6) — session-based auth with PostgreSQL persistence, no JWTs
- Sign-up is disabled — only admin can create users (agents) via the admin plugin
- Server config: `server/src/lib/auth.ts` — Prisma adapter, email/password enabled, admin plugin
- All auth routes handled by `app.all('/api/auth/*', toNodeHandler(auth))`
- Auth middleware: `server/src/middleware/auth.ts` — `requireAuth` validates session from cookie and attaches to `req.session`
- Express Request type augmented with `session` in `server/src/types.d.ts`
- Client auth: `client/src/lib/auth-client.ts` — exports `useSession`, `signIn`, `signOut`
- Protected routes use `<ProtectedRoute>` wrapper in `client/src/components/ProtectedRoute.tsx`
- Login calls `POST /api/auth/sign-in/email`; session cookie set automatically by better-auth
- Prisma models for auth: `User`, `Session`, `Account`, `Verification` (all managed by better-auth)
- Admin user seeded via `bun db:seed` using `ADMIN_EMAIL` / `ADMIN_PASSWORD` env vars

## Database

- PostgreSQL + Prisma ORM
- Session/Account/Verification tables managed by better-auth (in Prisma schema, not `connect-pg-simple`)
- Prisma models: `User`, `Session`, `Account`, `Verification`, `Ticket`, `KnowledgeBase`

## AI

- Claude API (`claude-sonnet-4-6`) via Anthropic Node.js SDK
- Used for: ticket classification, AI summaries, suggested replies
- Knowledge base is a simple `KnowledgeBase` DB table (title + content)

## Implementation Phases

See `implementation-plan.md` for the full task breakdown. Phases:
1. Project setup ✅
2. Authentication (in progress — login page built with shadcn)
3. Ticket management (core)
4. User management
5. AI features
6. Email ingestion & sending
7. Dashboard
8. Polish & hardening

## Component Testing

- **Vitest** + **React Testing Library** for component tests
- Test files live next to the component: `ComponentName.test.tsx`
- Test setup: `client/src/test/setup.ts` (loads jest-dom matchers)
- Shared test wrapper: `client/src/test/test-utils.tsx` — `renderWithProviders` wraps components in QueryClientProvider + MemoryRouter
- Run tests: `bun run test` from `client/` (not `bun test` — that invokes Bun's built-in runner)
- Run in watch mode: `bun run test:watch`
- Mock API calls with `vi.mock("axios")` and `vi.mocked(axios)` — do not mock React Query itself
- Mock `auth-client` module when the component or its children use `useSession`
- Use accessible queries (`getByRole`, `getByText`, `getByLabel`) over test IDs or CSS selectors

## E2E Testing

- **Playwright** for end-to-end tests
- Test files live in `e2e/` at the project root (e.g. `e2e/login.spec.ts`)
- Config: `playwright.config.ts` at the project root
- Use the `e2e-test-writer` agent to write new E2E tests — it follows project conventions for locators, auth helpers, and shadcn/Base UI component patterns
- Run tests: `npx playwright test` (or `--headed` / `--ui` / `--debug`)
- Tests use accessible locators (`getByRole`, `getByLabel`, `getByText`) over CSS selectors
- Auth helper: `e2e/helpers/auth.ts` — reusable `loginAsAdmin` function

## Environment Variables (server/.env)

```
DATABASE_URL          PostgreSQL connection string
BETTER_AUTH_SECRET    Session signing secret
BETTER_AUTH_URL       Server base URL for auth (e.g. http://localhost:3000)
CLIENT_URL            Frontend origin for CORS (default: http://localhost:5173)
PORT                  Server port (default: 3000)
ADMIN_EMAIL           Email for the seeded admin user
ADMIN_PASSWORD        Password for the seeded admin user
ANTHROPIC_API_KEY     Claude API key
```

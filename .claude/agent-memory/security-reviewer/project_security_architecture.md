---
name: Helpdesk Security Architecture
description: Key security-relevant architectural facts about the helpdesk app as of first review (2026-04-07)
type: project
---

Auth stack: better-auth v1.5.6, session-based (no JWTs), cookie-based, Prisma/PostgreSQL backend. Admin plugin enabled. Sign-up disabled — only admin can create agents via admin plugin API.

CORS: single trusted origin from CLIENT_URL env var, credentials: true. No wildcard. Well-configured.

Session middleware: requireAuth in server/src/middleware/auth.ts calls auth.api.getSession, attaches to req.session. No role check inside the middleware itself — callers must check role separately.

Routes as of initial review: Only two application routes exist — GET /api/health (public) and GET /api/me (requireAuth). No ticket or user management routes yet (project is in early development, phase 2).

Client-side auth: ProtectedRoute.tsx checks session and optional role prop. Role check is client-side only — no server-side enforcement of role on /api/me or any other route yet.

Prisma schema: No Ticket or KnowledgeBase models yet. Auth models (User, Session, Account, Verification) are present. Role enum: admin / agent (lowercase, not uppercase ADMIN/AGENT as mentioned in CLAUDE.md — discrepancy).

**Why:** First security review pass to establish baseline.
**How to apply:** When new routes are added, flag any that are missing requireAuth or role checks against this baseline. The role-check gap is the primary concern to track.

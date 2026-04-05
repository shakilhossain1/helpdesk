# Implementation Plan

## Phase 1 — Project Setup

- [ ] Initialize monorepo with `client/` and `server/` directories
- [ ] Set up Express + TypeScript in `server/`
- [ ] Set up React + TypeScript  in `client/`
- [ ] Set up PostgreSQL and configure Prisma

---

## Phase 2 — Authentication

- [ ] Design `User` schema (id, name, email, password hash, role: admin | agent)
- [ ] Design `Session` schema (id, userId, expiresAt)
- [ ] Seed script: create default admin user on startup if none exists
- [ ] `POST /auth/login` — validate credentials, create session, set cookie
- [ ] `POST /auth/logout` — destroy session
- [ ] `GET /auth/me` — return current user from session
- [ ] Session middleware — attach user to request on every protected route
- [ ] Login page (React)
- [ ] Protected route wrapper (redirect to login if no session)

---

## Phase 3 — Ticket Management (Core)

- [ ] Design `Ticket` schema (id, subject, body, senderEmail, senderName, status, category, createdAt, updatedAt)
- [ ] `POST /tickets` — create a ticket
- [ ] `GET /tickets` — list tickets with filtering (status, category) and sorting (date, status)
- [ ] `GET /tickets/:id` — get a single ticket with full details
- [ ] `PATCH /tickets/:id/status` — update ticket status (open → resolved → closed)
- [ ] Ticket list page — table with filters and sort controls
- [ ] Ticket detail page — full view of ticket content and metadata
- [ ] Status update UI — dropdown or buttons on the detail page

---

## Phase 4 — User Management

- [ ] `POST /users` — create agent (admin only)
- [ ] `GET /users` — list all agents (admin only)
- [ ] `DELETE /users/:id` — deactivate agent (admin only)
- [ ] Role-based access control middleware (restrict routes by role)
- [ ] User management page — list agents, create new agent form (admin only)

---

## Phase 5 — AI Features

- [ ] Set up Anthropic SDK and Claude API credentials
- [ ] Design `KnowledgeBase` schema (id, title, content) — simple DB table
- [ ] Knowledge base seed data (common Q&A entries)
- [ ] Auto-classify ticket category on creation (Claude prompt → category)
- [ ] Generate AI summary for a ticket (on demand or on creation)
- [ ] Generate AI-suggested reply for a ticket (pulls relevant knowledge base entries)
- [ ] Auto-generate and store a draft response when a ticket is created
- [ ] Display AI summary and suggested reply on ticket detail page
- [ ] Allow agent to edit and approve suggested reply before sending

---

## Phase 6 — Email Ingestion & Sending

- [ ] Set up Postmark (or Resend) account and configure inbound webhook
- [ ] `POST /webhooks/inbound-email` — parse inbound email, create ticket
- [ ] Send auto-acknowledgement email to student on ticket creation
- [ ] Send final reply email to student when agent approves and sends a response
- [ ] Handle email reply threading (match reply to existing ticket by subject/thread ID)

---

## Phase 7 — Dashboard

- [ ] `GET /dashboard/stats` — return counts by status and category
- [ ] Dashboard page — summary cards (open, resolved, closed ticket counts)
- [ ] Recent tickets list on dashboard
- [ ] Link dashboard stats to filtered ticket list views

---

## Phase 8 — Polish & Hardening

- [ ] Form validation on all inputs (client and server)
- [ ] Error handling middleware in Express (consistent error response format)
- [ ] Loading and empty states in the UI
- [ ] Pagination on ticket list
- [ ] Toast notifications for actions (status update, reply sent, etc.)
- [ ] Confirm dialogs for destructive actions (close ticket, delete user)

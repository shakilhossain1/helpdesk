# Tech Stack

## Frontend
- **React** — UI framework
- **TypeScript** — type safety
- **Tailwind CSS + shadcn/ui** — styling and component library

## Backend
- **Node.js + Express** — API server
- **TypeScript** — type safety

## Database
- **PostgreSQL** — primary data store for tickets, users, sessions, and categories
- **Prisma** — ORM

## Authentication
- **Database sessions** — session tokens stored in PostgreSQL; no JWTs

## AI
- **Claude API (claude-sonnet-4-6)** — ticket classification, summaries, and suggested replies
- **Anthropic Node.js SDK** — API client

## Email Ingestion
- **Postmark** (or **Resend**) — inbound email webhook to create tickets from support emails

## Deployment
- TBD

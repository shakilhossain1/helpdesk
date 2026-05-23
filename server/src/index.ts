import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import { toNodeHandler } from 'better-auth/node'
import { auth } from './lib/auth'
import { requireAuth } from './middleware/auth'
import usersRouter from './routes/users'
import ticketsRouter from './routes/tickets'
import webhooksRouter from './routes/webhooks'
import prisma from './lib/prisma'
import { HttpError } from './lib/errors'
import type { Request, Response, NextFunction } from 'express'

if (!process.env.BETTER_AUTH_SECRET || process.env.BETTER_AUTH_SECRET.length < 32) {
  console.error("BETTER_AUTH_SECRET must be set to a random string of at least 32 characters")
  process.exit(1)
}

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is required")
  process.exit(1)
}

const app = express()
const PORT = process.env.PORT ?? 3000

app.use(helmet())

app.use(
  cors({
    origin: process.env.CLIENT_URL ?? 'http://localhost:5173',
    credentials: true,
  })
)

const isProduction = process.env.NODE_ENV === 'production'

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later' },
  skip: () => !isProduction,
})

app.all('/api/auth/{*splat}', authLimiter, toNodeHandler(auth))

app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/users', usersRouter)
app.use('/api/tickets', ticketsRouter)
app.use('/api/webhooks', webhooksRouter)

app.get('/api/me', requireAuth, (req, res) => {
  const { id, name, email, role, image } = req.session.user
  res.json({ user: { id, name, email, role, image } })
})

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message })
    return
  }
  console.error(err)
  res.status(500).json({ error: "Internal server error" })
})

app.listen(PORT, async () => {
  await prisma.$connect()
  console.log(`Server running on http://localhost:${PORT}`)
})

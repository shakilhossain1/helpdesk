import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { toNodeHandler } from 'better-auth/node'
import { auth } from './lib/auth'
import { requireAuth } from './middleware/auth'
import prisma from './lib/prisma'

const app = express()
const PORT = process.env.PORT ?? 3000

app.use(
  cors({
    origin: process.env.CLIENT_URL ?? 'http://localhost:5173',
    credentials: true,
  })
)

app.all('/api/auth/*', toNodeHandler(auth))

app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.get('/api/me', requireAuth, (req, res) => {
  res.json(req.session)
})

app.listen(PORT, async () => {
  await prisma.$connect()
  console.log(`Server running on http://localhost:${PORT}`)
})

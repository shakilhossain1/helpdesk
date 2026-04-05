import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import prisma from './lib/prisma'
const app = express()
const PORT = process.env.PORT ?? 3000

app.use(
  cors({
    origin: process.env.CLIENT_URL ?? 'http://localhost:5173',
    credentials: true,
  })
)

app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.listen(PORT, async () => {
  await prisma.$connect()
  console.log(`Server running on http://localhost:${PORT}`)
})

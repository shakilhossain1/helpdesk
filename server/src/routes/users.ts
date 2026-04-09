import { Router } from "express"
import { requireAuth } from "../middleware/auth"
import { requireRole } from "../middleware/auth"
import prisma from "../lib/prisma"

const router = Router()

router.get("/", requireAuth, requireRole("admin"), async (_req, res) => {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      banned: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  })

  res.json({ users })
})

export default router

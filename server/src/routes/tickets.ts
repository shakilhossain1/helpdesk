import { Router } from "express"
import { requireAuth } from "../middleware/auth"
import prisma from "../lib/prisma"
import type { TicketStatus, TicketCategory } from "@helpdesk/shared"

const router = Router()

// List tickets with optional filters
router.get("/", requireAuth, async (req, res) => {
  const { status, category } = req.query

  const where: Record<string, unknown> = {}
  if (status) where.status = status as TicketStatus
  if (category) where.category = category as TicketCategory

  const tickets = await prisma.ticket.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      assignedTo: {
        select: { id: true, name: true, email: true },
      },
    },
  })

  res.json({ tickets })
})

// Get single ticket
router.get("/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id)
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid ticket ID" })
    return
  }

  const ticket = await prisma.ticket.findUnique({
    where: { id },
    include: {
      assignedTo: {
        select: { id: true, name: true, email: true },
      },
    },
  })

  if (!ticket) {
    res.status(404).json({ error: "Ticket not found" })
    return
  }

  res.json({ ticket })
})

// Create ticket manually
router.post("/", requireAuth, async (req, res) => {
  const { subject, body, senderEmail, senderName, category } = req.body

  if (!subject || !body || !senderEmail || !senderName) {
    res.status(400).json({ error: "subject, body, senderEmail, and senderName are required" })
    return
  }

  const ticket = await prisma.ticket.create({
    data: { subject, body, senderEmail, senderName, category },
  })

  res.status(201).json({ ticket })
})

// Update ticket status
router.patch("/:id/status", requireAuth, async (req, res) => {
  const id = Number(req.params.id)
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid ticket ID" })
    return
  }
  const { status } = req.body

  if (!status || !["OPEN", "RESOLVED", "CLOSED"].includes(status)) {
    res.status(400).json({ error: "status must be OPEN, RESOLVED, or CLOSED" })
    return
  }

  const ticket = await prisma.ticket.findUnique({
    where: { id },
  })

  if (!ticket) {
    res.status(404).json({ error: "Ticket not found" })
    return
  }

  const updated = await prisma.ticket.update({
    where: { id },
    data: { status },
  })

  res.json({ ticket: updated })
})

export default router

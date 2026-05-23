import { Router } from "express"
import { z } from "zod"
import { requireAuth } from "../middleware/auth"
import prisma from "../lib/prisma"
import { HttpError } from "../lib/errors"
import { validate } from "../lib/validate"
import type { TicketStatus, TicketCategory } from "@helpdesk/shared"
import type { Prisma } from "@prisma/client"

const router = Router()

const TICKET_INCLUDE = {
  assignedTo: { select: { id: true, name: true, email: true } },
} as const

const SORTABLE_COLUMNS = new Set([
  "subject", "senderName", "status", "category", "createdAt", "assignedTo",
])

const ticketIdSchema = z.coerce.number().int().positive({ message: "Invalid ticket ID" })

const createTicketSchema = z.object({
  subject: z.string().min(1, "subject is required"),
  body: z.string().min(1, "body is required"),
  senderEmail: z.email("senderEmail must be a valid email"),
  senderName: z.string().min(1, "senderName is required"),
  category: z.enum(["GENERAL_QUESTION", "TECHNICAL_QUESTION", "REFUND_REQUEST"]).optional(),
})

const updateStatusSchema = z.object({
  status: z.enum(["OPEN", "RESOLVED", "CLOSED"]),
})

async function requireTicket(id: number) {
  const ticket = await prisma.ticket.findUnique({ where: { id }, include: TICKET_INCLUDE })
  if (!ticket) throw new HttpError(404, "Ticket not found")
  return ticket
}

// List tickets with optional filters, search, and sorting
router.get("/", requireAuth, async (req, res) => {
  const { status, category, sortBy, sortOrder, search } = req.query

  const where: Prisma.TicketWhereInput = {}
  if (status) where.status = status as TicketStatus
  if (category) where.category = category as TicketCategory
  if (typeof search === "string" && search.trim()) {
    where.OR = [
      { subject:     { contains: search, mode: "insensitive" } },
      { senderName:  { contains: search, mode: "insensitive" } },
      { senderEmail: { contains: search, mode: "insensitive" } },
    ]
  }

  const col = typeof sortBy === "string" && SORTABLE_COLUMNS.has(sortBy) ? sortBy : "createdAt"
  const dir: "asc" | "desc" = sortOrder === "asc" ? "asc" : "desc"
  const orderBy = (col === "assignedTo"
    ? { assignedTo: { name: dir } }
    : { [col]: dir }) as Prisma.TicketOrderByWithRelationInput

  const tickets = await prisma.ticket.findMany({ where, orderBy, include: TICKET_INCLUDE })
  res.json({ tickets })
})

// Get single ticket
router.get("/:id", requireAuth, async (req, res) => {
  const ticket = await requireTicket(validate(ticketIdSchema, req.params.id))
  res.json({ ticket })
})

// Create ticket manually
router.post("/", requireAuth, async (req, res) => {
  const data = validate(createTicketSchema, req.body)
  const ticket = await prisma.ticket.create({ data })
  res.status(201).json({ ticket })
})

// Update ticket status
router.patch("/:id/status", requireAuth, async (req, res) => {
  const { status } = validate(updateStatusSchema, req.body)
  const ticket = await requireTicket(validate(ticketIdSchema, req.params.id))
  const updated = await prisma.ticket.update({ where: { id: ticket.id }, data: { status } })
  res.json({ ticket: updated })
})

export default router

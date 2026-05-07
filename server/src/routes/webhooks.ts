import { Router } from "express"
import prisma from "../lib/prisma"

const router = Router()

function parseFrom(from: string): { senderName: string; senderEmail: string } {
  // Match "Name <email>" format
  const match = from.match(/^(.+?)\s*<([^>]+)>$/)
  if (match) {
    return { senderName: match[1].trim(), senderEmail: match[2].trim() }
  }
  // Plain email
  return { senderName: from.trim(), senderEmail: from.trim() }
}

// Inbound email webhook — no auth required
router.post("/inbound-email", async (req, res) => {
  const { from, subject, body, messageId, inReplyTo } = req.body

  if (!from || !subject || !body) {
    res.status(400).json({ error: "from, subject, and body are required" })
    return
  }

  const { senderName, senderEmail } = parseFrom(from)

  // Idempotency: skip if messageId already exists
  if (messageId) {
    const existing = await prisma.ticket.findUnique({
      where: { messageId },
    })
    if (existing) {
      res.json({ ticket: existing })
      return
    }
  }

  // Threading: if inReplyTo matches an existing ticket's messageId, update that ticket
  if (inReplyTo) {
    const existingTicket = await prisma.ticket.findUnique({
      where: { messageId: inReplyTo },
    })
    if (existingTicket) {
      const updated = await prisma.ticket.update({
        where: { id: existingTicket.id },
        data: {
          body: existingTicket.body + "\n\n---\n\n" + body,
          status: "OPEN",
          messageId,
        },
      })
      res.json({ ticket: updated })
      return
    }
  }

  // Create new ticket
  const ticket = await prisma.ticket.create({
    data: {
      subject,
      body,
      senderEmail,
      senderName,
      status: "OPEN",
      messageId: messageId ?? null,
      threadId: messageId ?? null,
      inReplyTo: inReplyTo ?? null,
    },
  })

  res.status(201).json({ ticket })
})

export default router

export type TicketStatus = "OPEN" | "RESOLVED" | "CLOSED"

export type TicketCategory =
  | "GENERAL_QUESTION"
  | "TECHNICAL_QUESTION"
  | "REFUND_REQUEST"

export interface Ticket {
  id: number
  subject: string
  body: string
  senderEmail: string
  senderName: string
  status: TicketStatus
  category: TicketCategory | null
  messageId: string | null
  threadId: string | null
  inReplyTo: string | null
  assignedToId: string | null
  assignedTo: { id: string; name: string; email: string } | null
  createdAt: string
  updatedAt: string
}

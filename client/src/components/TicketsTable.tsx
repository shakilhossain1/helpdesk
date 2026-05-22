import { useQuery } from "@tanstack/react-query"
import axios from "axios"
import type { Ticket } from "@helpdesk/shared"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table"
import { Badge } from "./ui/badge"
import { Skeleton } from "./ui/skeleton"

export type { Ticket }

const STATUS_BADGE: Record<Ticket["status"], "default" | "secondary" | "outline"> = {
  OPEN: "default",
  RESOLVED: "secondary",
  CLOSED: "outline",
}

const CATEGORY_LABEL: Record<NonNullable<Ticket["category"]>, string> = {
  GENERAL_QUESTION: "General",
  TECHNICAL_QUESTION: "Technical",
  REFUND_REQUEST: "Refund",
}

export default function TicketsTable() {
  const { data: tickets = [], isLoading, error } = useQuery({
    queryKey: ["tickets"],
    queryFn: async () => {
      const { data } = await axios.get("/api/tickets")
      return data.tickets as Ticket[]
    },
  })

  if (error) return <p className="text-destructive">Something went wrong</p>

  return (
    <div className="rounded-lg border bg-white">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-16">#</TableHead>
            <TableHead>Subject</TableHead>
            <TableHead>Sender</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Assigned To</TableHead>
            <TableHead>Received</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell><Skeleton className="h-4 w-8" /></TableCell>
                <TableCell><Skeleton className="h-4 w-48" /></TableCell>
                <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                <TableCell><Skeleton className="h-5 w-20 rounded-full" /></TableCell>
                <TableCell><Skeleton className="h-5 w-16 rounded-full" /></TableCell>
                <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                <TableCell><Skeleton className="h-4 w-24" /></TableCell>
              </TableRow>
            ))
          ) : tickets.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                No tickets yet
              </TableCell>
            </TableRow>
          ) : (
            tickets.map((ticket) => (
              <TableRow key={ticket.id}>
                <TableCell className="text-muted-foreground font-mono text-sm">
                  #{ticket.id}
                </TableCell>
                <TableCell className="font-medium max-w-xs truncate">
                  {ticket.subject}
                </TableCell>
                <TableCell>
                  <div className="text-sm">
                    <p className="font-medium">{ticket.senderName}</p>
                    <p className="text-muted-foreground">{ticket.senderEmail}</p>
                  </div>
                </TableCell>
                <TableCell>
                  {ticket.category ? (
                    <Badge variant="outline">{CATEGORY_LABEL[ticket.category]}</Badge>
                  ) : (
                    <span className="text-muted-foreground text-sm">—</span>
                  )}
                </TableCell>
                <TableCell>
                  <Badge variant={STATUS_BADGE[ticket.status]}>
                    {ticket.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {ticket.assignedTo ? ticket.assignedTo.name : "—"}
                </TableCell>
                <TableCell className="text-muted-foreground text-sm">
                  {new Date(ticket.createdAt).toLocaleDateString()}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}

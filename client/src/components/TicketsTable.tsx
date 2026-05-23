import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import axios from "axios"
import type { Ticket } from "@helpdesk/shared"
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table"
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
import { ArrowUp, ArrowDown, ArrowUpDown } from "lucide-react"

export type { Ticket }

interface TicketsTableProps {
  statusFilter: Ticket["status"] | "ALL"
  categoryFilter: NonNullable<Ticket["category"]> | "ALL"
  search: string
}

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

function SortIcon({ sorted }: { sorted: false | "asc" | "desc" }) {
  if (sorted === "asc") return <ArrowUp className="ml-1 inline h-3 w-3" />
  if (sorted === "desc") return <ArrowDown className="ml-1 inline h-3 w-3" />
  return <ArrowUpDown className="ml-1 inline h-3 w-3 opacity-40" />
}

const columns: ColumnDef<Ticket>[] = [
  {
    accessorKey: "subject",
    header: "Subject",
    cell: ({ getValue }) => (
      <span className="font-medium max-w-xs truncate block">{getValue<string>()}</span>
    ),
  },
  {
    accessorKey: "senderName",
    header: "Sender",
    cell: ({ row }) => (
      <div className="text-sm">
        <p className="font-medium">{row.original.senderName}</p>
        <p className="text-muted-foreground">{row.original.senderEmail}</p>
      </div>
    ),
  },
  {
    accessorKey: "category",
    header: "Category",
    cell: ({ getValue }) => {
      const cat = getValue<Ticket["category"]>()
      return cat ? (
        <Badge variant="outline">{CATEGORY_LABEL[cat]}</Badge>
      ) : (
        <span className="text-muted-foreground text-sm">—</span>
      )
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ getValue }) => {
      const status = getValue<Ticket["status"]>()
      return <Badge variant={STATUS_BADGE[status]}>{status}</Badge>
    },
  },
  {
    accessorKey: "assignedTo",
    header: "Assigned To",
    enableSorting: false,
    cell: ({ getValue }) => {
      const assignedTo = getValue<Ticket["assignedTo"]>()
      return (
        <span className="text-sm text-muted-foreground">
          {assignedTo ? assignedTo.name : "—"}
        </span>
      )
    },
  },
  {
    accessorKey: "createdAt",
    header: "Received",
    cell: ({ getValue }) => (
      <span className="text-muted-foreground text-sm">
        {new Date(getValue<string>()).toLocaleDateString()}
      </span>
    ),
  },
]

export default function TicketsTable({ statusFilter, categoryFilter, search }: TicketsTableProps) {
  const [sorting, setSorting] = useState<SortingState>([{ id: "createdAt", desc: true }])

  const sortBy = sorting[0]?.id ?? "createdAt"
  const sortOrder = sorting[0]?.desc === false ? "asc" : "desc"

  const { data: tickets = [], isLoading, error } = useQuery({
    queryKey: ["tickets", sortBy, sortOrder, statusFilter, categoryFilter, search],
    queryFn: async () => {
      const { data } = await axios.get("/api/tickets", {
        params: {
          sortBy,
          sortOrder,
          ...(statusFilter !== "ALL" && { status: statusFilter }),
          ...(categoryFilter !== "ALL" && { category: categoryFilter }),
          ...(search && { search }),
        },
      })
      return data.tickets as Ticket[]
    },
  })

  const table = useReactTable({
    data: tickets,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    manualSorting: true,
  })

  if (error) return <p className="text-destructive">Something went wrong</p>

  return (
    <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                const canSort = header.column.getCanSort()
                const sorted = header.column.getIsSorted()
                return (
                  <TableHead
                    key={header.id}
                    className={canSort ? "cursor-pointer select-none" : ""}
                    onClick={canSort ? header.column.getToggleSortingHandler() : undefined}
                  >
                    {flexRender(header.column.columnDef.header, header.getContext())}
                    {canSort && <SortIcon sorted={sorted} />}
                  </TableHead>
                )
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i}>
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
              <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                No tickets found
              </TableCell>
            </TableRow>
          ) : (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
  )
}

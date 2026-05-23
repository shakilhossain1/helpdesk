import type { Ticket } from "@helpdesk/shared"
import { Button } from "./ui/button"
import { Input } from "./ui/input"
import { Search } from "lucide-react"

const STATUS_OPTIONS: Array<{ value: Ticket["status"] | "ALL"; label: string }> = [
  { value: "ALL", label: "All" },
  { value: "OPEN", label: "Open" },
  { value: "RESOLVED", label: "Resolved" },
  { value: "CLOSED", label: "Closed" },
]

const CATEGORY_OPTIONS: Array<{ value: NonNullable<Ticket["category"]> | "ALL"; label: string }> = [
  { value: "ALL", label: "All" },
  { value: "GENERAL_QUESTION", label: "General" },
  { value: "TECHNICAL_QUESTION", label: "Technical" },
  { value: "REFUND_REQUEST", label: "Refund" },
]

interface TicketsFiltersProps {
  search: string
  onSearchChange: (value: string) => void
  statusFilter: Ticket["status"] | "ALL"
  onStatusChange: (value: Ticket["status"] | "ALL") => void
  categoryFilter: NonNullable<Ticket["category"]> | "ALL"
  onCategoryChange: (value: NonNullable<Ticket["category"]> | "ALL") => void
}

export default function TicketsFilters({
  search,
  onSearchChange,
  statusFilter,
  onStatusChange,
  categoryFilter,
  onCategoryChange,
}: TicketsFiltersProps) {
  return (
    <div className="p-4 border-b space-y-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search tickets…"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-9"
        />
      </div>
      <div className="flex flex-wrap gap-4">
        <div className="flex items-center gap-1.5">
          <span className="text-sm text-muted-foreground font-medium">Status:</span>
          {STATUS_OPTIONS.map((opt) => (
            <Button
              key={opt.value}
              size="sm"
              variant={statusFilter === opt.value ? "default" : "outline"}
              onClick={() => onStatusChange(opt.value)}
            >
              {opt.label}
            </Button>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-sm text-muted-foreground font-medium">Category:</span>
          {CATEGORY_OPTIONS.map((opt) => (
            <Button
              key={opt.value}
              size="sm"
              variant={categoryFilter === opt.value ? "default" : "outline"}
              onClick={() => onCategoryChange(opt.value)}
            >
              {opt.label}
            </Button>
          ))}
        </div>
      </div>
    </div>
  )
}

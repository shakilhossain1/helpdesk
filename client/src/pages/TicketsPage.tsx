import { useState, useEffect } from "react"
import type { Ticket } from "@helpdesk/shared"
import Navbar from "../components/Navbar"
import TicketsTable from "../components/TicketsTable"
import TicketsFilters from "../components/TicketsFilters"

export default function TicketsPage() {
  const [statusFilter, setStatusFilter] = useState<Ticket["status"] | "ALL">("ALL")
  const [categoryFilter, setCategoryFilter] = useState<NonNullable<Ticket["category"]> | "ALL">("ALL")
  const [search, setSearch] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300)
    return () => clearTimeout(t)
  }, [search])

  return (
    <div className="min-h-screen bg-muted/40">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">Tickets</h1>
        </div>
        <div className="rounded-lg border bg-white">
          <TicketsFilters
            search={search}
            onSearchChange={setSearch}
            statusFilter={statusFilter}
            onStatusChange={setStatusFilter}
            categoryFilter={categoryFilter}
            onCategoryChange={setCategoryFilter}
          />
          <TicketsTable
            statusFilter={statusFilter}
            categoryFilter={categoryFilter}
            search={debouncedSearch}
          />
        </div>
      </div>
    </div>
  )
}

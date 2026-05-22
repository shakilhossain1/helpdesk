import Navbar from "../components/Navbar"
import TicketsTable from "../components/TicketsTable"

export default function TicketsPage() {
  return (
    <div className="min-h-screen bg-muted/40">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">Tickets</h1>
        </div>
        <TicketsTable />
      </div>
    </div>
  )
}

import Navbar from "../components/Navbar"
import CreateUserDialog from "../components/CreateUserDialog"
import UsersTable from "../components/UsersTable"

export default function UsersPage() {
  return (
    <div className="min-h-screen bg-muted/40">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">Users</h1>
          <CreateUserDialog />
        </div>

        <UsersTable />
      </div>
    </div>
  )
}

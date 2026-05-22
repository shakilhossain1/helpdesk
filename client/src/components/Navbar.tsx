import { Link, useNavigate } from "react-router-dom"
import { authClient, useSession } from "../lib/auth-client"

export default function Navbar() {
  const { data: session } = useSession()
  const navigate = useNavigate()

  async function handleSignOut() {
    await authClient.signOut()
    navigate("/login")
  }

  return (
    <nav className="bg-white shadow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-gray-800">Helpdesk</Link>
        <div className="flex items-center gap-4">
          <Link to="/tickets" className="text-sm text-gray-600 hover:text-gray-800">
            Tickets
          </Link>
          {session?.user?.role === "admin" && (
            <Link to="/users" className="text-sm text-gray-600 hover:text-gray-800">
              Users
            </Link>
          )}
          <span className="text-sm text-gray-600">
            {session?.user?.name}
          </span>
          <button
            onClick={handleSignOut}
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            Sign out
          </button>
        </div>
      </div>
    </nav>
  )
}

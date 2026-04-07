import { useNavigate } from "react-router-dom"
import { authClient, useSession } from "../lib/auth-client"

export default function HomePage() {
  const { data: session } = useSession()
  const navigate = useNavigate()

  async function handleSignOut() {
    await authClient.signOut()
    navigate("/login")
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-800">Helpdesk</h1>
          <div className="flex items-center gap-4">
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
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <p className="text-gray-600">Welcome to the Helpdesk dashboard.</p>
      </main>
    </div>
  )
}

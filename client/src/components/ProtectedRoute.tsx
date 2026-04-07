import { Navigate } from "react-router-dom"
import { useSession } from "../lib/auth-client"
import { type UserRole } from "../constants/roles"

export default function ProtectedRoute({
  children,
  role,
}: {
  children: React.ReactNode
  role?: UserRole
}) {
  const { data: session, isPending } = useSession()

  if (isPending) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    )
  }

  if (!session) {
    return <Navigate to="/login" />
  }

  if (role && session.user.role !== role) {
    return <Navigate to="/" />
  }

  return <>{children}</>
}

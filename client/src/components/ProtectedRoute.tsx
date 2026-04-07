import { Navigate } from "react-router-dom"
import { useSession } from "../lib/auth-client"

export default function ProtectedRoute({
  children,
}: {
  children: React.ReactNode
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

  return <>{children}</>
}

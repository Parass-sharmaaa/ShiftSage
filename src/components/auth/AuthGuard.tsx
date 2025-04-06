
import { ReactNode } from "react"
import { useAuth } from "@/contexts/AuthContext"
import { Navigate, useLocation } from "react-router-dom"

interface AuthGuardProps {
  children: ReactNode
  requireAuth?: boolean
  allowedRoles?: string[]
}

export function AuthGuard({ 
  children, 
  requireAuth = true,
  allowedRoles
}: AuthGuardProps) {
  const { isAuthenticated, user } = useAuth()
  const location = useLocation()

  // Redirect to login if not authenticated
  if (requireAuth && !isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // For routes that require role-based access
  if (isAuthenticated && allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />
  }

  // Render children if authenticated or auth not required
  return <>{children}</>
}

export default AuthGuard

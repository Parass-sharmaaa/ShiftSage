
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

  // For routes that require role-based access
  if (isAuthenticated && allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />
  }

  // Always render children otherwise (since we're auto-authenticated)
  return <>{children}</>
}

export default AuthGuard


import { ReactNode, useEffect } from "react"
import { useAuth } from "@/contexts/AuthContext"
import { Navigate, useLocation } from "react-router-dom"
import { toast } from "sonner"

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

  // Log current auth state for debugging
  useEffect(() => {
    console.log("AuthGuard state:", { 
      isAuthenticated, 
      userRole: user?.role, 
      location: location.pathname,
      allowedRoles
    });
  }, [isAuthenticated, user, location.pathname, allowedRoles]);

  // Redirect to login if not authenticated
  if (requireAuth && !isAuthenticated) {
    console.log("AuthGuard: Redirecting to login");
    toast.error("You must be logged in to access this page");
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // For routes that require role-based access
  if (isAuthenticated && allowedRoles && user && !allowedRoles.includes(user.role)) {
    console.log("AuthGuard: Insufficient permissions, redirecting to home");
    toast.error("You don't have permission to access this page");
    return <Navigate to="/" replace />
  }

  // Render children if authenticated or auth not required
  return <>{children}</>
}

export default AuthGuard

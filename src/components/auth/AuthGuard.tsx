
import { ReactNode, useEffect } from "react"
import { useAuth } from "@/contexts/auth"  // Updated import path
import { Navigate, useLocation } from "react-router-dom"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"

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
  const { isAuthenticated, user, isLoadingAuth } = useAuth()
  const location = useLocation()

  // Log current auth state for debugging
  useEffect(() => {
    console.log("AuthGuard check:", { 
      isAuthenticated, 
      userRole: user?.role, 
      path: location.pathname,
      allowedRoles,
      isLoading: isLoadingAuth
    });
  }, [isAuthenticated, user, location.pathname, allowedRoles, isLoadingAuth]);

  // Show loading state while authentication is being checked
  if (isLoadingAuth) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading authentication...</p>
        </div>
      </div>
    );
  }

  // Redirect to login if not authenticated and auth is required
  if (requireAuth && !isAuthenticated) {
    console.log("AuthGuard: Redirecting to login, not authenticated");
    // Don't show error toast when initially loading the app
    if (location.pathname !== "/") {
      toast.error("You must be logged in to access this page");
    }
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // Redirect to dashboard if authenticated and trying to access auth pages
  if (isAuthenticated && !requireAuth) {
    console.log("AuthGuard: Already authenticated, redirecting to dashboard");
    return <Navigate to="/" replace />
  }

  // For routes that require role-based access
  if (isAuthenticated && allowedRoles && user && !allowedRoles.includes(user.role)) {
    console.log(`AuthGuard: User role ${user.role} not in allowed roles:`, allowedRoles);
    toast.error("You don't have permission to access this page");
    return <Navigate to="/" replace />
  }

  // Render children if authentication checks pass
  return <>{children}</>
}

export default AuthGuard

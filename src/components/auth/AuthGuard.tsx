import { ReactNode, useEffect } from "react"
import { useAuth } from "@/contexts/auth"
import { Navigate, useLocation } from "react-router-dom"
import { toast } from "sonner"
import { Loader2 } from "lucide-react"
import logger from '@/lib/logger';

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
  const { isAuthenticated, user, isLoadingAuth, isLoggingOut } = useAuth()
  const location = useLocation()

  useEffect(() => {
    logger.debug("Auth Guard: Path:", { pathname: location.pathname });
    logger.debug("Auth Guard: User role:", { role: user?.role });
    logger.debug("Auth Guard: Allowed roles:", { allowedRoles });
    logger.debug("Auth Guard: Is authenticated:", { isAuthenticated });
  }, [isAuthenticated, user, location.pathname, allowedRoles]);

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
    logger.error("Auth Guard: Redirecting to login - not authenticated", { pathname: location.pathname });
    
    // Only show the toast if not redirected, not on login page, not on logout page, AND not currently logging out
    const wasRedirected = location.state && location.state.from;
    if (!isLoggingOut && !wasRedirected && location.pathname !== "/login" && location.pathname !== "/logout") { 
      toast.error("You must be logged in to access this page", {
        id: 'auth-required-toast' // Add unique ID
      }); 
    }
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  // Redirect to dashboard if authenticated and trying to access auth pages
  if (!requireAuth && isAuthenticated) {
    logger.error("Auth Guard: Redirecting to dashboard - already authenticated", { pathname: location.pathname });
    return <Navigate to="/" replace />
  }

  // For routes that require role-based access
  if (requireAuth && isAuthenticated && allowedRoles && user && !allowedRoles.includes(user.role)) {
    logger.error("Auth Guard: Access denied due to role restrictions", { userRole: user.role, allowedRoles });
    logger.debug("User role:", { userRole: user.role, allowedRoles });
    toast.error("You don't have permission to access this page");
    return <Navigate to="/" replace />
  }

  // Render children if authentication checks pass
  return <>{children}</>
}

export default AuthGuard


import { useState, useEffect } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import TopNavbar from "../layout/TopNavbar";
import { useAuth } from "@/contexts/auth";  // Updated import path
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export function AppLayout() {
  const { isAuthenticated, user, isLoadingAuth } = useAuth();
  const [isMounted, setIsMounted] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setIsMounted(true);
    
    // Log the auth state for debugging
    console.log("AppLayout mounted, auth state:", { 
      isAuthenticated, 
      userRole: user?.role,
      isLoading: isLoadingAuth
    });
    
    // Redirect to login if not authenticated and not currently loading
    if (!isLoadingAuth && !isAuthenticated) {
      console.log("Not authenticated, redirecting to login");
      navigate('/login', { state: { from: location } });
    }
  }, [isAuthenticated, isLoadingAuth, navigate, location, user]);

  // Show loading spinner while auth is being checked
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

  if (!isAuthenticated) {
    return null; // Will be redirected by the effect
  }

  return (
    <div className="flex min-h-screen flex-col">
      {isMounted && <TopNavbar />}
      <main className="flex-1 p-6 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}

export default AppLayout;

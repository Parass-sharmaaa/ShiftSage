
import { useState, useEffect } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import TopNavbar from "../layout/TopNavbar";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export function AppLayout() {
  const { isAuthenticated, user } = useAuth();
  const [isMounted, setIsMounted] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setIsMounted(true);
    
    // Redirect to login if not authenticated
    if (!isAuthenticated) {
      console.log("Not authenticated, redirecting to login");
      navigate('/login', { state: { from: location } });
    } else {
      console.log("User authenticated:", user?.role);
    }
    
    console.log("AppLayout mounted, auth state:", { isAuthenticated, userRole: user?.role });
  }, [isAuthenticated, navigate, location, user]);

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

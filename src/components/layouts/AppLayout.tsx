
import { useState, useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import TopNavbar from "../layout/TopNavbar";
import { useAuth } from "@/contexts/AuthContext";

export function AppLayout() {
  const { isAuthenticated } = useAuth();
  const [isMounted, setIsMounted] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setIsMounted(true);
    
    // Redirect to login if not authenticated
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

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

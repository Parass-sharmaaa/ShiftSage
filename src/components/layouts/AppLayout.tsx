
import { useState, useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom";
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
      {isMounted && (
        <header className="bg-white border-b border-gray-200 px-4 py-3">
          <div className="container mx-auto flex items-center justify-between">
            <div className="text-xl font-bold">ShiftSage</div>
            <nav className="space-x-4">
              <a href="/" className="text-blue-600 hover:text-blue-800">Dashboard</a>
              <a href="/employees" className="text-gray-600 hover:text-gray-800">Employees</a>
              <a href="/overtime-requests" className="text-gray-600 hover:text-gray-800">Overtime</a>
            </nav>
          </div>
        </header>
      )}
      <main className="flex-1 p-6 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}

export default AppLayout;

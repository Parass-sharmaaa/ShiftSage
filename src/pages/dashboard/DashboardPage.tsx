
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/auth";
import { useOvertime } from "@/contexts/overtime";
import DashboardHeader from "@/components/dashboard/sections/DashboardHeader";
import DashboardContent from "@/components/dashboard/sections/DashboardContent";
import { useDashboardRefresh } from "@/hooks/dashboard/useDashboardRefresh";

export default function DashboardPage() {
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const { refreshRequests } = useOvertime();
  const { refreshing, handleRefresh, isConnected } = useDashboardRefresh();

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        await refreshRequests();
      } catch (err) {
        setError("Failed to load dashboard data");
        console.error("Dashboard loading error:", err);
      }
    };

    loadDashboard();
  }, [refreshRequests]);

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <DashboardHeader 
          user={user} 
          error={error} 
          refreshing={refreshing} 
          onRefresh={handleRefresh} 
          isConnected={isConnected}
        />
        <DashboardContent />
      </div>
    </div>
  );
}

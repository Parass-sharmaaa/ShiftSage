
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/auth";
import { useOvertime } from "@/contexts/overtime";
import DashboardHeader from "@/components/dashboard/sections/DashboardHeader";
import DashboardContent from "@/components/dashboard/sections/DashboardContent";
import { useDashboardRefresh } from "@/hooks/dashboard/useDashboardRefresh";
import { DashboardStats } from "@/types";

export default function DashboardPage() {
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const { 
    refreshRequests,
    loading,
    getUserRequests,
    getPendingRequests,
    getDepartmentRequests,
    getOvertimeByDepartment,
    getOvertimeTrend,
    getProductivityMetrics,
    getDepartmentComparison,
    getShiftOvertimeTrends,
    getResidencyData,
    getDashboardStats,
    realTimeEnabled
  } = useOvertime();
  
  const { refreshing, handleRefresh, isConnected } = useDashboardRefresh();
  
  // Initialize state for the dashboard data
  const [departmentData, setDepartmentData] = useState([]);
  const [trendData, setTrendData] = useState([]);
  const [userRequests, setUserRequests] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [recentRequests, setRecentRequests] = useState([]);
  const [productivityMetrics, setProductivityMetrics] = useState([]);
  const [departmentComparison, setDepartmentComparison] = useState([]);
  const [shiftOvertimeTrends, setShiftOvertimeTrends] = useState([]);
  const [residencyData, setResidencyData] = useState([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalRequests: 0,
    pendingRequests: 0,
    approvedRequests: 0,
    rejectedRequests: 0,
    totalHours: 0,
    approvedHours: 0
  });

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

  // Load data when user becomes available
  useEffect(() => {
    if (user) {
      setUserRequests(getUserRequests());
      setPendingRequests(getPendingRequests());
      setRecentRequests(getDepartmentRequests());
      setDepartmentData(getOvertimeByDepartment());
      setTrendData(getOvertimeTrend());
      setProductivityMetrics(getProductivityMetrics());
      setDepartmentComparison(getDepartmentComparison());
      setShiftOvertimeTrends(getShiftOvertimeTrends());
      setResidencyData(getResidencyData());
      setStats(getDashboardStats());
    }
  }, [
    user,
    getUserRequests,
    getPendingRequests,
    getDepartmentRequests,
    getOvertimeByDepartment,
    getOvertimeTrend,
    getProductivityMetrics,
    getDepartmentComparison,
    getShiftOvertimeTrends,
    getResidencyData,
    getDashboardStats
  ]);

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
          isConnected={isConnected || realTimeEnabled}
        />
        <DashboardContent 
          user={user}
          loading={loading}
          stats={stats}
          departmentData={departmentData}
          trendData={trendData}
          pendingRequests={pendingRequests}
          userRequests={userRequests}
          recentRequests={recentRequests}
          productivityMetrics={productivityMetrics}
          departmentComparison={departmentComparison}
          shiftOvertimeTrends={shiftOvertimeTrends}
          residencyData={residencyData}
        />
      </div>
    </div>
  );
}

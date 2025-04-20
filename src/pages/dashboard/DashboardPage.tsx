import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/auth";
import { useOvertime } from "@/contexts/overtime";
import DashboardHeader from "@/components/dashboard/sections/DashboardHeader";
import DashboardContent from "@/components/dashboard/sections/DashboardContent";
import { useDashboardRefresh } from "@/hooks/dashboard/useDashboardRefresh";
import { OvertimeByDepartment, OvertimeTrend, OvertimeRequest, ProductivityMetric, DepartmentComparison, ShiftOvertimeTrend, ResidencyData } from "@/types";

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
    getDashboardStats,
    getProductivityMetrics,
    getDepartmentComparison,
    getShiftOvertimeTrends,
    getResidencyData,
    realTimeEnabled
  } = useOvertime();
  
  const { refreshing, handleRefresh, isConnected } = useDashboardRefresh();
  
  // Initialize state for the dashboard data
  const [stats, setStats] = useState({
    totalRequests: 0,
    pendingRequests: 0,
    approvedRequests: 0,
    rejectedRequests: 0,
    totalHours: 0,
    approvedHours: 0
  });
  const [departmentData, setDepartmentData] = useState<OvertimeByDepartment[]>([]);
  const [trendData, setTrendData] = useState<OvertimeTrend[]>([]);
  const [userRequests, setUserRequests] = useState<OvertimeRequest[]>([]);
  const [pendingRequests, setPendingRequests] = useState<OvertimeRequest[]>([]);
  const [recentRequests, setRecentRequests] = useState<OvertimeRequest[]>([]);
  const [productivityMetrics, setProductivityMetrics] = useState<ProductivityMetric[]>([]);
  const [departmentComparison, setDepartmentComparison] = useState<DepartmentComparison[]>([]);
  const [shiftOvertimeTrends, setShiftOvertimeTrends] = useState<ShiftOvertimeTrend[]>([]);
  const [residencyData, setResidencyData] = useState<ResidencyData[]>([]);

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
      setStats(getDashboardStats());
      setProductivityMetrics(getProductivityMetrics());
      setDepartmentComparison(getDepartmentComparison());
      setShiftOvertimeTrends(getShiftOvertimeTrends());
      setResidencyData(getResidencyData());
    }
  }, [
    user,
    getUserRequests,
    getPendingRequests,
    getDepartmentRequests,
    getOvertimeByDepartment,
    getOvertimeTrend,
    getDashboardStats,
    getProductivityMetrics,
    getDepartmentComparison,
    getShiftOvertimeTrends,
    getResidencyData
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

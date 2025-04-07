
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/auth";
import { useOvertime } from "@/contexts/overtime";
import DashboardHeader from "@/components/dashboard/sections/DashboardHeader";
import DashboardContent from "@/components/dashboard/sections/DashboardContent";
import { useDashboardRefresh } from "@/hooks/dashboard/useDashboardRefresh";
import { DashboardStats } from "@/types";
import { useOvertimeDataSync } from "@/hooks/useOvertimeDataSync";
import { useSupabaseAnalytics } from "@/hooks/analytics/useSupabaseAnalytics";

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
  
  // Set up real-time data synchronization
  const { isConnected } = useOvertimeDataSync();
  
  // Get analytics data directly from Supabase
  const {
    overtimeTrends: supabaseOvertimeTrends,
    departmentComparison: supabaseDepartmentComparison,
    shiftOvertimeTrends: supabaseShiftOvertimeTrends,
    residencyData: supabaseResidencyData,
    productivityMetrics: supabaseProductivityMetrics
  } = useSupabaseAnalytics();
  
  const { refreshing, handleRefresh } = useDashboardRefresh();
  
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
      
      // Use Supabase analytics data if available, otherwise fall back to context methods
      setDepartmentData(
        supabaseDepartmentComparison.length > 0 
          ? supabaseDepartmentComparison 
          : getOvertimeByDepartment()
      );
      
      setTrendData(
        supabaseOvertimeTrends.length > 0 
          ? supabaseOvertimeTrends 
          : getOvertimeTrend()
      );
      
      setProductivityMetrics(
        supabaseProductivityMetrics.length > 0 
          ? supabaseProductivityMetrics 
          : getProductivityMetrics()
      );
      
      setDepartmentComparison(
        supabaseDepartmentComparison.length > 0 
          ? supabaseDepartmentComparison 
          : getDepartmentComparison()
      );
      
      setShiftOvertimeTrends(
        supabaseShiftOvertimeTrends.length > 0 
          ? supabaseShiftOvertimeTrends 
          : getShiftOvertimeTrends()
      );
      
      setResidencyData(
        supabaseResidencyData.length > 0 
          ? supabaseResidencyData 
          : getResidencyData()
      );
      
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
    getDashboardStats,
    supabaseOvertimeTrends,
    supabaseDepartmentComparison,
    supabaseShiftOvertimeTrends,
    supabaseResidencyData,
    supabaseProductivityMetrics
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

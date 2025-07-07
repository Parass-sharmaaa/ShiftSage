import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/auth";
import { useOvertime } from "@/contexts/overtime/useOvertime";
import DashboardHeader from "@/components/dashboard/sections/DashboardHeader";
import DashboardContent from "@/components/dashboard/sections/DashboardContent";

import { OvertimeByDepartment, OvertimeTrend, OvertimeRequest, ProductivityMetric, DepartmentComparison, ShiftOvertimeTrend, ResidencyData } from "@/types"
import logger from '@/lib/logger';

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

  } = useOvertime();
  

  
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
        logger.error("Dashboard loading error:", err);
      }
    };

    loadDashboard();
  }, [refreshRequests]);

  // Load data when user becomes available
  useEffect(() => {
    if (user) {
      setUserRequests(getUserRequests());
      // Pass maxOvertime for plant managers
      const maxOvertime = user?.role === 'plant_manager' ? 104 : undefined; // TODO: replace 104 with cached value if available
      setPendingRequests(getPendingRequests(maxOvertime));
      setRecentRequests(getDepartmentRequests());
      const departmentData = getOvertimeByDepartment();
      setDepartmentData(Array.isArray(departmentData) ? departmentData : []);
      const trendData = getOvertimeTrend();
      setTrendData(Array.isArray(trendData) ? trendData : []);
      const stats = getDashboardStats();
      const isValidStats = (val: unknown): val is { totalRequests: number; pendingRequests: number; approvedRequests: number; rejectedRequests: number; totalHours: number; approvedHours: number } => {
        return val !== null && typeof val === 'object' && !Array.isArray(val)
          && 'totalRequests' in val && typeof (val as Record<string, unknown>).totalRequests === 'number'
          && 'pendingRequests' in val && typeof (val as Record<string, unknown>).pendingRequests === 'number'
          && 'approvedRequests' in val && typeof (val as Record<string, unknown>).approvedRequests === 'number'
          && 'rejectedRequests' in val && typeof (val as Record<string, unknown>).rejectedRequests === 'number'
          && 'totalHours' in val && typeof (val as Record<string, unknown>).totalHours === 'number'
          && 'approvedHours' in val && typeof (val as Record<string, unknown>).approvedHours === 'number';
      };
      setStats(isValidStats(stats) ? stats : {
        totalRequests: 0,
        pendingRequests: 0,
        approvedRequests: 0,
        rejectedRequests: 0,
        totalHours: 0,
        approvedHours: 0
      });
      const prodMetrics = getProductivityMetrics();
      setProductivityMetrics(Array.isArray(prodMetrics) ? prodMetrics : []);
      const deptComp = getDepartmentComparison();
      setDepartmentComparison(Array.isArray(deptComp) ? deptComp : []);
      const shiftTrends = getShiftOvertimeTrends();
      setShiftOvertimeTrends(Array.isArray(shiftTrends) ? shiftTrends : []);
      const residency = getResidencyData();
      setResidencyData(Array.isArray(residency) ? residency : []);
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
    <div className="flex flex-col h-full min-h-0">
      <div className="flex-1 min-h-0 space-y-4 p-4 md:p-8 pt-6 pb-0">
        <DashboardHeader 
          user={user}
          error={error}
          isConnected={true}
          refreshing={loading}
          onRefresh={refreshRequests}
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

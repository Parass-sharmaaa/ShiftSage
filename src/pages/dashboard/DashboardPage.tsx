import { useEffect, useMemo } from "react";
import { useAuth } from "@/contexts/auth";
import { useOvertime } from "@/contexts/overtime/useOvertime";
import DashboardHeader from "@/components/dashboard/sections/DashboardHeader";
import DashboardContent from "@/components/dashboard/sections/DashboardContent";
import { toast } from "sonner";
import { OvertimeStatus, UserRole } from "@/types/enums";



export default function DashboardPage() {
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
    // ✅ NEW: Get overtimeRequests directly from context for reactive updates
    overtimeRequests
  } = useOvertime();
  

  
  // ✅ NEW: Calculate other data reactively from overtimeRequests
  const departmentData = useMemo(() => {
    const data = getOvertimeByDepartment();
    return Array.isArray(data) ? data : [];
  }, [getOvertimeByDepartment]);
  
  const trendData = useMemo(() => {
    const data = getOvertimeTrend();
    return Array.isArray(data) ? data : [];
  }, [getOvertimeTrend]);
  
  const userRequests = useMemo(() => {
    return getUserRequests();
  }, [getUserRequests]);
  
  const pendingRequests = useMemo(() => {
    const maxOvertime = user?.role === UserRole.PLANT_MANAGER ? 104 : undefined;
    return getPendingRequests(maxOvertime);
  }, [getPendingRequests, user?.role]);
  
  const recentRequests = useMemo(() => {
    return getDepartmentRequests();
  }, [getDepartmentRequests]);
  
  const productivityMetrics = useMemo(() => {
    const data = getProductivityMetrics();
    return Array.isArray(data) ? data : [];
  }, [getProductivityMetrics]);
  
  const departmentComparison = useMemo(() => {
    const data = getDepartmentComparison();
    return Array.isArray(data) ? data : [];
  }, [getDepartmentComparison]);
  
  const shiftOvertimeTrends = useMemo(() => {
    const data = getShiftOvertimeTrends();
    return Array.isArray(data) ? data : [];
  }, [getShiftOvertimeTrends]);
  
  const residencyData = useMemo(() => {
    const data = getResidencyData();
    return Array.isArray(data) ? data : [];
  }, [getResidencyData]);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        await refreshRequests();
      } catch {
        toast.error("Failed to load dashboard data");
      }
    };

    loadDashboard();
  }, [refreshRequests]);

  // ✅ NEW: Simplified useEffect - just refresh requests on mount
  useEffect(() => {
    if (user) {
      refreshRequests();
    }
  }, [user, refreshRequests]);

              // ✅ REACTIVE: Calculate stats directly from overtimeRequests for real-time updates
              const stats = useMemo(() => {
                try {
                  // Calculate stats directly from overtimeRequests array for immediate reactivity
                  const totalRequests = overtimeRequests.length;
                  const pendingRequests = overtimeRequests.filter(req => req.status === OvertimeStatus.PENDING).length;
                  const approvedRequests = overtimeRequests.filter(req => req.status === OvertimeStatus.APPROVED).length;
                  const rejectedRequests = overtimeRequests.filter(req => req.status === OvertimeStatus.REJECTED).length;
                  const totalHours = overtimeRequests.reduce((sum, req) => sum + (req.hours || 0), 0);
                  const approvedHours = overtimeRequests
                    .filter(req => req.status === OvertimeStatus.APPROVED)
                    .reduce((sum, req) => sum + (req.hours || 0), 0);
                  
                  return {
                    totalRequests,
                    pendingRequests,
                    approvedRequests,
                    rejectedRequests,
                    totalHours,
                    approvedHours
                  };
                } catch (error) {
                  console.error("Failed to calculate dashboard stats:", error);
                  return {
                    totalRequests: 0,
                    pendingRequests: 0,
                    approvedRequests: 0,
                    rejectedRequests: 0,
                    totalHours: 0,
                    approvedHours: 0
                  };
                }
              }, [overtimeRequests]);

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="flex-1 min-h-0 space-y-4 p-4 md:p-8 pt-6 pb-0">
        <DashboardHeader 
          user={user}
          error={null}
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
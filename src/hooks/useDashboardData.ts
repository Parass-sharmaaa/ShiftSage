
import { useAuth } from "@/contexts/AuthContext"
import { useOvertime } from "@/contexts/OvertimeContext"
import { useState, useMemo } from "react"

/**
 * Hook to fetch and prepare all dashboard-related data
 * @returns Dashboard data, state, and refresh function
 */
export const useDashboardData = () => {
  const { user } = useAuth()
  const { 
    getUserRequests, 
    getPendingRequests,
    getDepartmentRequests,
    getDashboardStats,
    getOvertimeByDepartment,
    getOvertimeTrend,
    getProductivityMetrics,
    getDepartmentComparison,
    getShiftOvertimeTrends,
    getResidencyData,
    refreshRequests,
    loading,
    error
  } = useOvertime()
  
  const [refreshing, setRefreshing] = useState(false)
  
  if (!user) return { loading, error, refreshing }
  
  // Memoize expensive calculations
  const stats = useMemo(() => getDashboardStats(), [getDashboardStats]);
  const departmentData = useMemo(() => getOvertimeByDepartment(), [getOvertimeByDepartment]);
  const trendData = useMemo(() => getOvertimeTrend(), [getOvertimeTrend]);
  const productivityMetrics = useMemo(() => getProductivityMetrics(), [getProductivityMetrics]);
  const departmentComparison = useMemo(() => getDepartmentComparison(), [getDepartmentComparison]);
  const shiftOvertimeTrends = useMemo(() => getShiftOvertimeTrends(), [getShiftOvertimeTrends]);
  const residencyData = useMemo(() => getResidencyData(), [getResidencyData]);
  
  const userRequests = useMemo(() => getUserRequests(), [getUserRequests]);
  const pendingRequests = useMemo(() => getPendingRequests(), [getPendingRequests]);
  const departmentRequests = useMemo(() => getDepartmentRequests(), [getDepartmentRequests]);
  
  // Determine which requests to show based on user role
  const recentRequests = useMemo(() => {
    if (user.role === 'plant_manager' || user.role === 'super_admin' || user.role === 'hr') {
      return [...departmentRequests].sort((a, b) => {
        return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
      })
    }
    return userRequests;
  }, [user.role, departmentRequests, userRequests]);
  
  const handleRefresh = async () => {
    setRefreshing(true)
    await refreshRequests()
    setRefreshing(false)
  }
  
  return {
    user,
    loading,
    error,
    refreshing,
    stats,
    departmentData,
    trendData,
    productivityMetrics,
    departmentComparison,
    shiftOvertimeTrends,
    residencyData,
    userRequests,
    pendingRequests,
    departmentRequests,
    recentRequests,
    handleRefresh
  }
}

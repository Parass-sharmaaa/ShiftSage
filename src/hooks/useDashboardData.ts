
import { useAuth } from "@/contexts/AuthContext"
import { useOvertime } from "@/contexts/OvertimeContext"
import { useState } from "react"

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
    getCostAnalysisData,
    getDepartmentComparison,
    getShiftOvertimeTrends,
    getResidencyData,
    refreshRequests,
    loading,
    error
  } = useOvertime()
  
  const [refreshing, setRefreshing] = useState(false)
  
  if (!user) return { loading, error, refreshing }
  
  const stats = getDashboardStats()
  const departmentData = getOvertimeByDepartment()
  const trendData = getOvertimeTrend()
  const productivityMetrics = getProductivityMetrics()
  const costAnalysisData = getCostAnalysisData()
  const departmentComparison = getDepartmentComparison()
  const shiftOvertimeTrends = getShiftOvertimeTrends()
  const residencyData = getResidencyData()
  
  const userRequests = getUserRequests()
  const pendingRequests = getPendingRequests()
  const departmentRequests = getDepartmentRequests()
  
  // Determine which requests to show based on user role
  let recentRequests = userRequests
  
  if (user.role === 'plant_manager' || user.role === 'super_admin' || user.role === 'hr') {
    recentRequests = [...departmentRequests].sort((a, b) => {
      return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
    })
  }
  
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
    costAnalysisData,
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

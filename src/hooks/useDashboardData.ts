
import { useAuth } from "@/contexts/auth"
import { useUserDashboardData } from "./dashboard/useUserDashboardData"
import { useOvertimeChartData } from "./dashboard/useOvertimeChartData"
import { useAnalyticsData } from "./dashboard/useAnalyticsData"
import { useDashboardRefresh } from "./dashboard/useDashboardRefresh"
import { useCallback } from "react"

/**
 * Composing hook to fetch and prepare all dashboard-related data
 * This hook combines multiple smaller hooks for better organization
 * @returns Dashboard data, state, and refresh function
 */
export const useDashboardData = () => {
  const { user } = useAuth()
  
  // User dashboard data (requests, stats)
  const {
    loading,
    error,
    userRequests,
    pendingRequests,
    departmentRequests,
    recentRequests,
    stats
  } = useUserDashboardData()
  
  // Chart data (departments, trends)
  const {
    departmentData,
    trendData
  } = useOvertimeChartData()
  
  // Analytics data
  const {
    productivityMetrics,
    departmentComparison,
    shiftOvertimeTrends,
    residencyData
  } = useAnalyticsData()
  
  // Refresh functionality
  const {
    refreshing,
    handleRefresh
  } = useDashboardRefresh()
  
  // Return combined data from all hooks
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

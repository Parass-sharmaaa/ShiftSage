
import { useAuth } from "@/contexts/auth"
import { useOvertime } from "@/contexts/overtime"
import { useState, useMemo } from "react"
import { toast } from "sonner"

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
  
  if (!user) {
    console.log("Dashboard data: No user found")
    return { loading, error, refreshing }
  }
  
  // Memoize expensive calculations
  const stats = useMemo(() => {
    try {
      console.log("Calculating dashboard stats")
      return getDashboardStats()
    } catch (error) {
      console.error("Error getting dashboard stats:", error)
      toast.error("Failed to load dashboard statistics")
      return {
        totalRequests: 0,
        pendingRequests: 0,
        approvedRequests: 0,
        rejectedRequests: 0,
        totalHours: 0,
        approvedHours: 0
      }
    }
  }, [getDashboardStats]);
  
  const departmentData = useMemo(() => {
    try {
      console.log("Calculating department data")
      return getOvertimeByDepartment()
    } catch (error) {
      console.error("Error getting overtime by department:", error)
      toast.error("Failed to load department data")
      return []
    }
  }, [getOvertimeByDepartment]);
  
  const trendData = useMemo(() => {
    try {
      console.log("Calculating trend data")
      return getOvertimeTrend()
    } catch (error) {
      console.error("Error getting overtime trends:", error)
      toast.error("Failed to load overtime trend data")
      return []
    }
  }, [getOvertimeTrend]);
  
  const productivityMetrics = useMemo(() => {
    try {
      return getProductivityMetrics()
    } catch (error) {
      console.error("Error getting productivity metrics:", error)
      return []
    }
  }, [getProductivityMetrics]);
  
  const departmentComparison = useMemo(() => {
    try {
      return getDepartmentComparison()
    } catch (error) {
      console.error("Error getting department comparison:", error)
      return []
    }
  }, [getDepartmentComparison]);
  
  const shiftOvertimeTrends = useMemo(() => {
    try {
      return getShiftOvertimeTrends()
    } catch (error) {
      console.error("Error getting shift overtime trends:", error)
      return []
    }
  }, [getShiftOvertimeTrends]);
  
  const residencyData = useMemo(() => {
    try {
      return getResidencyData()
    } catch (error) {
      console.error("Error getting residency data:", error)
      return []
    }
  }, [getResidencyData]);
  
  const userRequests = useMemo(() => {
    try {
      console.log("Getting user requests")
      return getUserRequests()
    } catch (error) {
      console.error("Error getting user requests:", error)
      toast.error("Failed to load your requests")
      return []
    }
  }, [getUserRequests]);
  
  const pendingRequests = useMemo(() => {
    try {
      console.log("Getting pending requests")
      return getPendingRequests()
    } catch (error) {
      console.error("Error getting pending requests:", error)
      toast.error("Failed to load pending requests")
      return []
    }
  }, [getPendingRequests]);
  
  const departmentRequests = useMemo(() => {
    try {
      console.log("Getting department requests")
      return getDepartmentRequests()
    } catch (error) {
      console.error("Error getting department requests:", error)
      toast.error("Failed to load department requests")
      return []
    }
  }, [getDepartmentRequests]);
  
  // Determine which requests to show based on user role
  const recentRequests = useMemo(() => {
    try {
      if (user.role === 'plant_manager' || user.role === 'super_admin' || user.role === 'hr') {
        return [...departmentRequests].sort((a, b) => {
          // Safety check for undefined or invalid dates
          if (!a.submittedAt || !b.submittedAt) {
            return 0; // If either date is missing, don't change the order
          }
          
          // Safely create Date objects
          const dateA = typeof a.submittedAt === 'string' ? new Date(a.submittedAt) : a.submittedAt;
          const dateB = typeof b.submittedAt === 'string' ? new Date(b.submittedAt) : b.submittedAt;
          
          // Check if dates are valid before comparing
          if (isNaN(dateA.getTime()) || isNaN(dateB.getTime())) {
            return 0;
          }
          
          return dateB.getTime() - dateA.getTime();
        })
      }
      return userRequests;
    } catch (error) {
      console.error("Error calculating recent requests:", error)
      return []
    }
  }, [user.role, departmentRequests, userRequests]);
  
  const handleRefresh = async () => {
    try {
      console.log("Refreshing dashboard data")
      setRefreshing(true)
      await refreshRequests()
      toast.success("Dashboard data refreshed")
    } catch (error) {
      console.error("Error refreshing requests:", error)
      toast.error("Failed to refresh dashboard data")
    } finally {
      setRefreshing(false)
    }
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

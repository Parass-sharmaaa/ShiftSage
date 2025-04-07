
import { useState } from "react"
import { useOvertimeBase } from "./useOvertimeBase"
import { useOvertimeRequests } from "./useOvertimeRequests"
import { useApprovals } from "./useApprovals"
import { useDataRetrieval } from "./useDataRetrieval"
import { useAnalyticsData } from "./useAnalyticsData"

export const useOvertimeData = () => {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  
  // Use the base hook for data fetching and state management
  const { 
    overtimeRequests, 
    setOvertimeRequests, 
    employees, 
    shifts, 
    refreshRequests, 
    user 
  } = useOvertimeBase()
  
  // Use the requests hook for submission functionality
  const { 
    submitOvertimeRequest,
    checkEmployeeOvertimeEligibility
  } = useOvertimeRequests(user, setOvertimeRequests, setLoading, setError)
  
  // Use the approvals hook for approval functionality
  const {
    approveOvertimeRequest,
    approveOvertimeRequestAsVP,
    rejectOvertimeRequest
  } = useApprovals(user, setOvertimeRequests, setLoading, setError)
  
  // Use the data retrieval hook for data retrieval functionality
  const {
    getOvertimeRequestById,
    getUserRequests,
    getPendingRequests,
    getDepartmentRequests,
    getDashboardStats,
    getDepartmentEmployees,
    getAllEmployees,
    getShifts,
    getAllRequests // Include the new method
  } = useDataRetrieval(user, overtimeRequests, employees, shifts)
  
  // Use the analytics hook for analytics functionality
  const {
    getOvertimeByDepartment,
    getOvertimeTrend,
    getProductivityMetrics,
    getDepartmentComparison,
    getShiftOvertimeTrends,
    getResidencyData
  } = useAnalyticsData(overtimeRequests, employees)
  
  return {
    overtimeRequests,
    setOvertimeRequests,
    employees,
    shifts,
    loading,
    error,
    refreshRequests,
    user,
    getOvertimeRequestById,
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
    getDepartmentEmployees,
    getAllEmployees,
    getShifts,
    checkEmployeeOvertimeEligibility,
    submitOvertimeRequest,
    approveOvertimeRequest,
    approveOvertimeRequestAsVP,
    rejectOvertimeRequest,
    getAllRequests // Export the new method
  }
}

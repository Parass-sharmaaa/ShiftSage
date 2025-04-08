
import React, { createContext, ReactNode, useMemo, useState } from 'react'
import { OvertimeContextType } from './OvertimeContextTypes'
import { useOvertimeData } from './hooks/useOvertimeData'
import { useApprovalHandlers } from './hooks/useApprovalHandlers'
import { useSubmissionHandlers } from './hooks/useSubmissionHandlers'
import { useRealtimeSubscriptions } from './hooks/useRealtimeSubscriptions'
import { useShifts } from './hooks/useShifts'
import { useAnalytics } from './hooks/useAnalytics'
import { useEligibilityCheck } from './hooks/useEligibilityCheck'
import { useRequestsFetching } from './hooks/useRequestsFetching'
import { userProfileToUser } from '@/utils/typeAdapters'
import { User, OvertimeRequest } from '@/types'

export const OvertimeContext = createContext<OvertimeContextType>({
  overtimeRequests: [],
  employees: [],
  loading: false,
  error: null,
  submitOvertimeRequest: async () => false,
  approveOvertimeRequest: async () => false,
  rejectOvertimeRequest: async () => false,
  refreshRequests: async () => {},
  submitDepartmentOvertimeRequest: async () => false,
  approveOvertimeRequestAsVP: async () => false,
  uploadWorkerTypeMetadata: async () => false,
  getUserRequests: () => [],
  getPendingRequests: () => [],
  getDepartmentRequests: () => [],
  getOvertimeRequestById: () => null,
  getDashboardStats: () => ({
    totalRequests: 0,
    pendingRequests: 0,
    approvedRequests: 0,
    rejectedRequests: 0,
    totalHours: 0,
    approvedHours: 0
  }),
  getOvertimeByDepartment: () => [],
  getOvertimeTrend: () => [],
  getProductivityMetrics: () => [],
  getDepartmentComparison: () => [],
  getShiftOvertimeTrends: () => [],
  getResidencyData: () => [],
  getAnalyticsSummary: () => ({
    totalHours: 0,
    averageHours: 0,
    changePercent: 0
  }),
  getEmployeeMonthlyOvertimeHours: () => 0,
  getDepartmentEmployees: async () => [], 
  getAllEmployees: async () => [], 
  getShifts: () => [],
  checkEmployeeOvertimeEligibility: async () => ({ requiresVPApproval: false }),
  getAllRequests: () => [],
  realTimeEnabled: false
})

export function OvertimeProvider({ children }: { children: ReactNode }) {
  // Import base overtime data
  const { 
    overtimeRequests, 
    setOvertimeRequests, 
    employees, 
    shifts: defaultShifts, 
    loading, 
    error,
    refreshRequests: baseRefreshRequests,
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
    checkEmployeeOvertimeEligibility: baseCheckEligibility,
    getDepartmentEmployees,
    getAllEmployees,
    getAllRequests
  } = useOvertimeData()
  
  // Use our new hooks
  const { shifts, getShifts } = useShifts(defaultShifts)
  const { getAnalyticsSummary, getEmployeeMonthlyOvertimeHours } = useAnalytics(overtimeRequests, user)
  const { checkEmployeeOvertimeEligibility } = useEligibilityCheck(overtimeRequests)
  const { fetchRequestsFromDB, refreshRequests } = useRequestsFetching(setOvertimeRequests, baseRefreshRequests)
  
  // Setup real-time subscriptions
  const { realTimeEnabled } = useRealtimeSubscriptions(refreshRequests)
  
  // Prepare user for submission and approval handlers
  const adaptedUser = userProfileToUser(user)
  
  // Import submission handlers
  const {
    submitOvertimeRequest: hookSubmitOvertimeRequest,
    submitDepartmentOvertimeRequest: hookSubmitDepartmentOvertimeRequest,
    uploadWorkerTypeMetadata: hookUploadWorkerTypeMetadata
  } = useSubmissionHandlers(adaptedUser, employees, overtimeRequests, setOvertimeRequests)
  
  // Import approval handlers
  const {
    approveOvertimeRequest: hookApproveOvertimeRequest,
    rejectOvertimeRequest: hookRejectOvertimeRequest,
    approveOvertimeRequestAsVP: hookApproveOvertimeRequestAsVP
  } = useApprovalHandlers(adaptedUser, setOvertimeRequests)
  
  // Create the submitOvertimeRequest function
  const submitOvertimeRequest = async (employeeId: string, request: any): Promise<boolean> => {
    return hookSubmitOvertimeRequest(employeeId, request)
  }

  // Create the context value with all our functions and values
  const contextValue = useMemo(() => ({
    overtimeRequests,
    employees,
    loading,
    error,
    submitOvertimeRequest,
    approveOvertimeRequest: hookApproveOvertimeRequest,
    rejectOvertimeRequest: hookRejectOvertimeRequest,
    refreshRequests,
    submitDepartmentOvertimeRequest: hookSubmitDepartmentOvertimeRequest,
    approveOvertimeRequestAsVP: hookApproveOvertimeRequestAsVP,
    uploadWorkerTypeMetadata: hookUploadWorkerTypeMetadata,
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
    getAnalyticsSummary,
    getEmployeeMonthlyOvertimeHours,
    getDepartmentEmployees,
    getAllEmployees,
    getShifts,
    checkEmployeeOvertimeEligibility,
    getAllRequests,
    realTimeEnabled
  }), [
    overtimeRequests,
    employees,
    loading,
    error,
    hookSubmitOvertimeRequest,
    hookApproveOvertimeRequest,
    hookRejectOvertimeRequest,
    refreshRequests,
    hookSubmitDepartmentOvertimeRequest,
    hookApproveOvertimeRequestAsVP,
    hookUploadWorkerTypeMetadata,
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
    shifts,
    getAllRequests,
    realTimeEnabled
  ])

  return (
    <OvertimeContext.Provider value={contextValue}>
      {children}
    </OvertimeContext.Provider>
  )
}


import React, { createContext, ReactNode, useMemo } from 'react'
import { OvertimeContextType } from './OvertimeContextTypes'
import { useOvertimeData } from './hooks/useOvertimeData'
import { useApprovalHandlers } from './hooks/useApprovalHandlers'
import { useSubmissionHandlers } from './hooks/useSubmissionHandlers'
import { useOvertimeDataRetrieval } from './hooks/useOvertimeDataRetrieval'
import { userProfileToUser } from '@/utils/typeAdapters'

// Create the context with default values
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
  
  // Added missing methods
  getDepartmentEmployees: () => [],
  getAllEmployees: () => [], 
  getShifts: () => [],
  checkEmployeeOvertimeEligibility: () => ({ requiresVPApproval: false })
});

export function OvertimeProvider({ children }: { children: ReactNode }) {
  // Use our custom hooks to organize the logic
  const { 
    overtimeRequests, 
    setOvertimeRequests, 
    employees, 
    shifts, 
    loading, 
    error,
    refreshRequests,
    user
  } = useOvertimeData()
  
  // Convert UserProfile to User type
  const adaptedUser = userProfileToUser(user)
  
  const {
    approveOvertimeRequest,
    rejectOvertimeRequest,
    approveOvertimeRequestAsVP
  } = useApprovalHandlers(adaptedUser, setOvertimeRequests)
  
  const {
    submitOvertimeRequest,
    submitDepartmentOvertimeRequest,
    uploadWorkerTypeMetadata
  } = useSubmissionHandlers(adaptedUser, employees, overtimeRequests, setOvertimeRequests)
  
  const dataRetrieval = useOvertimeDataRetrieval(adaptedUser, overtimeRequests, employees, shifts)
  
  // Memoize context value to prevent unnecessary renders
  const contextValue = useMemo(() => ({
    overtimeRequests,
    employees,
    loading,
    error,
    submitOvertimeRequest,
    approveOvertimeRequest,
    rejectOvertimeRequest,
    refreshRequests,
    submitDepartmentOvertimeRequest,
    approveOvertimeRequestAsVP,
    uploadWorkerTypeMetadata,
    ...dataRetrieval
  }), [
    overtimeRequests,
    employees,
    loading,
    error,
    submitOvertimeRequest,
    approveOvertimeRequest,
    rejectOvertimeRequest,
    refreshRequests,
    submitDepartmentOvertimeRequest,
    approveOvertimeRequestAsVP,
    uploadWorkerTypeMetadata,
    dataRetrieval
  ])

  return (
    <OvertimeContext.Provider value={contextValue}>
      {children}
    </OvertimeContext.Provider>
  )
}

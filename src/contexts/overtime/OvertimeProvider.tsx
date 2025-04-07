
import React, { createContext, ReactNode, useMemo } from 'react'
import { OvertimeContextType } from './OvertimeContextTypes'
import { useOvertimeData } from './hooks/useOvertimeData'
import { useApprovalHandlers } from './hooks/useApprovalHandlers'
import { useSubmissionHandlers } from './hooks/useSubmissionHandlers'
import { useOvertimeDataRetrieval } from './hooks/useOvertimeDataRetrieval'
import { userProfileToUser } from '@/utils/typeAdapters'

// Create the context
export const OvertimeContext = createContext<OvertimeContextType | undefined>(undefined)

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

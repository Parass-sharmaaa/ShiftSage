
import React, { createContext, ReactNode, useMemo } from 'react'
import { OvertimeContextType } from './OvertimeContextTypes'
import { useOvertimeData } from './hooks/useOvertimeData'
import { useApprovalHandlers } from './hooks/useApprovalHandlers'
import { useSubmissionHandlers } from './hooks/useSubmissionHandlers'
import { useOvertimeDataRetrieval } from './hooks/useOvertimeDataRetrieval'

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
  
  const {
    approveOvertimeRequest,
    rejectOvertimeRequest,
    approveOvertimeRequestAsVP
  } = useApprovalHandlers(user, setOvertimeRequests)
  
  const {
    submitOvertimeRequest,
    submitDepartmentOvertimeRequest,
    uploadWorkerTypeMetadata
  } = useSubmissionHandlers(user, employees, overtimeRequests, setOvertimeRequests)
  
  const dataRetrieval = useOvertimeDataRetrieval(user, overtimeRequests, employees, shifts)
  
  // Memoize context value to prevent unnecessary renders
  const contextValue = useMemo(() => ({
    overtimeRequests,
    employees, // Add the employees property to the context value
    loading,
    error,
    submitOvertimeRequest,
    approveOvertimeRequest,
    rejectOvertimeRequest,
    refreshRequests,
    submitDepartmentOvertimeRequest: submitDepartmentOvertimeRequest,
    approveOvertimeRequestAsVP,
    uploadWorkerTypeMetadata,
    ...dataRetrieval
  }), [
    overtimeRequests,
    employees, // Add employees to dependency array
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

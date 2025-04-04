
import React, { createContext, useState, ReactNode, useEffect, useCallback, useMemo } from 'react'
import { OvertimeRequest, OvertimeStatus, EmployeeOvertimeCompliance, WorkerType, User, OvertimeAnalytics, Shift } from '@/types'
import { useAuth } from '../AuthContext'
import { OvertimeContextType } from './OvertimeContextTypes'
import { mockOvertimeRequests } from '@/data/mockOvertimeData'
import { toast } from "sonner"

// Import utility functions
import { 
  calculateDashboardStats,
  calculateOvertimeByDepartment,
  calculateOvertimeTrend
} from "./utils/dashboardUtils"

import { 
  getProductivityMetrics,
  getAnalyticsSummary,
  getDepartmentComparison,
  getShiftOvertimeTrends,
  getResidencyData,
  getOvertimeAnalytics
} from "./utils/analyticsUtils"

import { 
  filterUserRequests, 
  filterDepartmentRequests, 
  filterPendingRequests 
} from './utils/filterUtils'

import {
  handleSubmitOvertimeRequest,
  handleUpdateRequestStatus,
  submitDepartmentOvertimeRequest,
  approveOvertimeRequestAsVP
} from './utils/requestHandlers'

import {
  checkEmployeeOvertimeEligibility,
  getEmployeeOvertimeCompliance,
  getEmployeeMonthlyOvertimeHours
} from './utils/eligibilityUtils'

import {
  mockEmployees,
  getDepartmentEmployees as getDepEmployees,
  getAllEmployees as getAllEmps,
  uploadWorkerTypeMetadata as uploadWorkerTypeMeta
} from './utils/employeeUtils'

import {
  mockShifts,
  getShifts as getAvailableShifts
} from './utils/shiftUtils'

// Use memoization for expensive operations
export const OvertimeContext = createContext<OvertimeContextType | undefined>(undefined)

export function OvertimeProvider({ children }: { children: ReactNode }) {
  const [overtimeRequests, setOvertimeRequests] = useState<OvertimeRequest[]>([])
  const [employees, setEmployees] = useState<User[]>(mockEmployees)
  const [shifts, setShifts] = useState<Shift[]>(mockShifts)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const { user } = useAuth()

  // Fetch data when user changes
  useEffect(() => {
    if (user) {
      handleFetchOvertimeRequests()
    }
  }, [user])

  // Memoized fetch function
  const handleFetchOvertimeRequests = useCallback(async () => {
    if (!user) return

    try {
      setLoading(true)
      setError(null)
      setOvertimeRequests(mockOvertimeRequests)
      console.log('Loaded mock overtime requests')
    } catch (error) {
      console.error('Error:', error)
      setError('Failed to load overtime requests')
      toast.error('Failed to load overtime requests', { 
        description: 'Please try refreshing the page or contact support'
      })
    } finally {
      setLoading(false)
    }
  }, [user])

  const refreshRequests = useCallback(async () => {
    await handleFetchOvertimeRequests()
  }, [handleFetchOvertimeRequests])

  // Request management functions
  const approveOvertimeRequest = useCallback((requestId: string, comment: string): Promise<boolean> => {
    return handleUpdateRequestStatus(user, setOvertimeRequests, requestId, 'approved', comment)
  }, [user])

  const rejectOvertimeRequest = useCallback((requestId: string, comment: string): Promise<boolean> => {
    return handleUpdateRequestStatus(user, setOvertimeRequests, requestId, 'rejected', comment)
  }, [user])

  // Memoized data getters
  const getOvertimeRequestById = useCallback((requestId: string): OvertimeRequest | undefined => {
    return overtimeRequests.find(request => request.id === requestId)
  }, [overtimeRequests])

  const getUserRequests = useCallback((): OvertimeRequest[] => {
    if (!user) return []
    return filterUserRequests(overtimeRequests, user.id)
  }, [user, overtimeRequests])

  const getDepartmentRequests = useCallback((): OvertimeRequest[] => {
    if (!user) return []
    return filterDepartmentRequests(overtimeRequests, user.department)
  }, [user, overtimeRequests])

  const getPendingRequests = useCallback((): OvertimeRequest[] => {
    return filterPendingRequests(overtimeRequests, user)
  }, [overtimeRequests, user])

  const getDashboardStats = useCallback(() => {
    let requests = []
    
    if (!user) return {
      totalRequests: 0,
      pendingRequests: 0,
      approvedRequests: 0,
      rejectedRequests: 0,
      totalHours: 0,
      approvedHours: 0
    }
    
    if (user.role === 'department_head') {
      requests = getUserRequests()
    } else if (user.role === 'plant_manager') {
      requests = getDepartmentRequests()
    } else {
      requests = overtimeRequests
    }
    
    return calculateDashboardStats(requests)
  }, [user, getUserRequests, getDepartmentRequests, overtimeRequests])

  const getOvertimeByDepartment = useCallback(() => {
    return calculateOvertimeByDepartment(overtimeRequests)
  }, [overtimeRequests])

  const getOvertimeTrend = useCallback(() => {
    return calculateOvertimeTrend(overtimeRequests)
  }, [overtimeRequests])

  const submitOvertimeRequest = useCallback(
    (request: Omit<OvertimeRequest, 'id' | 'employeeId' | 'employeeName' | 'status' | 'submittedAt'>): Promise<boolean> => {
      return handleSubmitOvertimeRequest(user, overtimeRequests, setOvertimeRequests, request)
    }, 
    [user, overtimeRequests]
  )

  const checkEligibility = useCallback((employeeId: string, hours: number) => {
    const employee = employees.find(emp => emp.id === employeeId);
    return checkEmployeeOvertimeEligibility(employee, employeeId, hours, overtimeRequests);
  }, [employees, overtimeRequests])

  const getCompliance = useCallback((employeeId: string): EmployeeOvertimeCompliance => {
    const employee = employees.find(emp => emp.id === employeeId);
    return getEmployeeOvertimeCompliance(employee, employeeId, overtimeRequests);
  }, [employees, overtimeRequests])

  const getDepartmentEmployees = useCallback((departmentId: string): User[] => {
    return getDepEmployees(employees, departmentId);
  }, [employees])

  const getAllEmployees = useCallback((): User[] => {
    return getAllEmps(employees);
  }, [employees])

  const getShifts = useCallback((): Shift[] => {
    return getAvailableShifts(shifts);
  }, [shifts])

  const getMonthlyOvertimeHours = useCallback((employeeId: string, month: number, year: number): number => {
    return getEmployeeMonthlyOvertimeHours(employeeId, month, year, overtimeRequests);
  }, [overtimeRequests])

  const handleSubmitDepartmentRequest = useCallback(
    (requests: Array<Omit<OvertimeRequest, 'id' | 'status' | 'submittedAt' | 'submittedById' | 'submittedByName'>>): Promise<boolean> => {
      return submitDepartmentOvertimeRequest(user, employees, overtimeRequests, setOvertimeRequests, requests);
    },
    [user, employees, overtimeRequests]
  )

  const handleApproveAsVP = useCallback((requestId: string, comment: string): Promise<boolean> => {
    return approveOvertimeRequestAsVP(user, setOvertimeRequests, requestId, comment);
  }, [user])

  const uploadWorkerTypeMetadata = useCallback(async (file: File) => {
    return uploadWorkerTypeMeta(file);
  }, [])

  // Memoize context value to prevent unnecessary renders
  const contextValue = useMemo(() => ({
    overtimeRequests,
    loading,
    error,
    submitOvertimeRequest,
    approveOvertimeRequest,
    rejectOvertimeRequest,
    getOvertimeRequestById,
    getUserRequests,
    getDepartmentRequests,
    getPendingRequests,
    getDashboardStats,
    getOvertimeByDepartment,
    getOvertimeTrend,
    getProductivityMetrics,
    getAnalyticsSummary,
    getDepartmentComparison,
    getShiftOvertimeTrends,
    getResidencyData,
    refreshRequests,
    
    submitDepartmentOvertimeRequest: handleSubmitDepartmentRequest,
    approveOvertimeRequestAsVP: handleApproveAsVP,
    getEmployeeOvertimeCompliance: getCompliance,
    getDepartmentEmployees,
    getAllEmployees,
    getOvertimeAnalytics,
    checkEmployeeOvertimeEligibility: checkEligibility,
    uploadWorkerTypeMetadata,
    getShifts,
    getEmployeeMonthlyOvertimeHours: getMonthlyOvertimeHours
  }), [
    overtimeRequests,
    loading,
    error,
    submitOvertimeRequest,
    approveOvertimeRequest,
    rejectOvertimeRequest,
    getOvertimeRequestById,
    getUserRequests,
    getDepartmentRequests,
    getPendingRequests,
    getDashboardStats,
    getOvertimeByDepartment,
    getOvertimeTrend,
    refreshRequests,
    handleSubmitDepartmentRequest,
    handleApproveAsVP,
    getCompliance,
    getDepartmentEmployees,
    getAllEmployees,
    checkEligibility,
    uploadWorkerTypeMetadata,
    getShifts,
    getMonthlyOvertimeHours
  ])

  return (
    <OvertimeContext.Provider value={contextValue}>
      {children}
    </OvertimeContext.Provider>
  )
}

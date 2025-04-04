
import React, { createContext, useState, ReactNode, useEffect } from 'react'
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

export const OvertimeContext = createContext<OvertimeContextType | undefined>(undefined)

export function OvertimeProvider({ children }: { children: ReactNode }) {
  const [overtimeRequests, setOvertimeRequests] = useState<OvertimeRequest[]>([])
  const [employees, setEmployees] = useState<User[]>(mockEmployees)
  const [shifts, setShifts] = useState<Shift[]>(mockShifts)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const { user } = useAuth()

  useEffect(() => {
    if (user) {
      handleFetchOvertimeRequests()
    }
  }, [user])

  async function handleFetchOvertimeRequests() {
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
  }

  const refreshRequests = async () => {
    await handleFetchOvertimeRequests()
  }

  const approveOvertimeRequest = (requestId: string, comment: string): Promise<boolean> => {
    return handleUpdateRequestStatus(user, setOvertimeRequests, requestId, 'approved', comment)
  }

  const rejectOvertimeRequest = (requestId: string, comment: string): Promise<boolean> => {
    return handleUpdateRequestStatus(user, setOvertimeRequests, requestId, 'rejected', comment)
  }

  const getOvertimeRequestById = (requestId: string): OvertimeRequest | undefined => {
    return overtimeRequests.find(request => request.id === requestId)
  }

  const getUserRequests = (): OvertimeRequest[] => {
    if (!user) return []
    return filterUserRequests(overtimeRequests, user.id)
  }

  const getDepartmentRequests = (): OvertimeRequest[] => {
    if (!user) return []
    return filterDepartmentRequests(overtimeRequests, user.department)
  }

  const getPendingRequests = (): OvertimeRequest[] => {
    return filterPendingRequests(overtimeRequests, user)
  }

  const getDashboardStats = () => {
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
  }

  const getOvertimeByDepartment = () => {
    return calculateOvertimeByDepartment(overtimeRequests)
  }

  const getOvertimeTrend = () => {
    return calculateOvertimeTrend(overtimeRequests)
  }

  const submitOvertimeRequest = (
    request: Omit<OvertimeRequest, 'id' | 'employeeId' | 'employeeName' | 'status' | 'submittedAt'>
  ): Promise<boolean> => {
    return handleSubmitOvertimeRequest(user, overtimeRequests, setOvertimeRequests, request)
  }

  const checkEligibility = (employeeId: string, hours: number) => {
    const employee = employees.find(emp => emp.id === employeeId);
    return checkEmployeeOvertimeEligibility(employee, employeeId, hours, overtimeRequests);
  }

  const getCompliance = (employeeId: string): EmployeeOvertimeCompliance => {
    const employee = employees.find(emp => emp.id === employeeId);
    return getEmployeeOvertimeCompliance(employee, employeeId, overtimeRequests);
  }

  const getDepartmentEmployees = (departmentId: string): User[] => {
    return getDepEmployees(employees, departmentId);
  };

  const getAllEmployees = (): User[] => {
    return getAllEmps(employees);
  };

  const getShifts = (): Shift[] => {
    return getAvailableShifts(shifts);
  };

  const getMonthlyOvertimeHours = (employeeId: string, month: number, year: number): number => {
    return getEmployeeMonthlyOvertimeHours(employeeId, month, year, overtimeRequests);
  };

  const handleSubmitDepartmentRequest = (
    requests: Array<Omit<OvertimeRequest, 'id' | 'status' | 'submittedAt' | 'submittedById' | 'submittedByName'>>
  ): Promise<boolean> => {
    return submitDepartmentOvertimeRequest(user, employees, overtimeRequests, setOvertimeRequests, requests);
  };

  const handleApproveAsVP = (requestId: string, comment: string): Promise<boolean> => {
    return approveOvertimeRequestAsVP(user, setOvertimeRequests, requestId, comment);
  };

  const uploadWorkerTypeMetadata = async (file: File) => {
    return uploadWorkerTypeMeta(file);
  };

  return (
    <OvertimeContext.Provider value={{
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
    }}>
      {children}
    </OvertimeContext.Provider>
  )
}

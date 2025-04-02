
import React, { createContext, useState, ReactNode, useEffect } from 'react'
import { OvertimeRequest, OvertimeStatus, EmployeeOvertimeCompliance, WorkerType, User, OvertimeAnalytics } from '@/types'
import { useAuth } from '../AuthContext'
import { OvertimeContextType } from './OvertimeContextTypes'
import { mockOvertimeRequests } from '@/data/mockOvertimeData'
import { 
  calculateDashboardStats,
  calculateOvertimeByDepartment,
  calculateOvertimeTrend,
  generateProductivityMetrics,
  generateCostAnalysisData,
  generateDepartmentComparison,
  generateShiftOvertimeTrends,
  generateResidencyData,
  generateAnalyticsSummary
} from "@/utils/overtimeUtils"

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
  getEmployeeOvertimeCompliance
} from './utils/eligibilityUtils'

import { toast } from "sonner"

const mockEmployees: User[] = [
  { id: '1', name: 'John Doe', email: 'john@example.com', role: 'department_head', department: 'Production', shift: 'Morning', position: 'Operator', workerType: 'local' },
  { id: '2', name: 'Jane Smith', email: 'jane@example.com', role: 'department_head', department: 'Production', shift: 'Evening', position: 'Technician', workerType: 'foreign' },
  { id: '3', name: 'Sam Wilson', email: 'sam@example.com', role: 'department_head', department: 'Logistics', shift: 'Night', position: 'Coordinator', workerType: 'local' },
  { id: '4', name: 'Tom Harris', email: 'tom@example.com', role: 'department_head', department: 'Logistics', shift: 'Morning', position: 'Driver', workerType: 'foreign' },
  { id: '5', name: 'Sarah Kim', email: 'sarah@example.com', role: 'department_head', department: 'Production', shift: 'Morning', position: 'Quality Control', workerType: 'local' },
]

export const OvertimeContext = createContext<OvertimeContextType | undefined>(undefined)

export function OvertimeProvider({ children }: { children: ReactNode }) {
  const [overtimeRequests, setOvertimeRequests] = useState<OvertimeRequest[]>([])
  const [employees, setEmployees] = useState<User[]>(mockEmployees)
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

  const getProductivityMetrics = () => {
    return generateProductivityMetrics()
  }

  const getCostAnalysisData = () => {
    return generateCostAnalysisData()
  }

  const getAnalyticsSummary = () => {
    return generateAnalyticsSummary()
  }

  const getDepartmentComparison = () => {
    return generateDepartmentComparison()
  }

  const getShiftOvertimeTrends = () => {
    return generateShiftOvertimeTrends()
  }

  const getResidencyData = () => {
    return generateResidencyData()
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
    return employees.filter(emp => emp.department === departmentId);
  };

  const handleSubmitDepartmentRequest = (
    requests: Array<Omit<OvertimeRequest, 'id' | 'status' | 'submittedAt' | 'submittedById' | 'submittedByName'>>
  ): Promise<boolean> => {
    return submitDepartmentOvertimeRequest(user, employees, overtimeRequests, setOvertimeRequests, requests);
  };

  const handleApproveAsVP = (requestId: string, comment: string): Promise<boolean> => {
    return approveOvertimeRequestAsVP(user, setOvertimeRequests, requestId, comment);
  };

  const getOvertimeAnalytics = (filters?: {
    departmentId?: string, 
    startDate?: string, 
    endDate?: string,
    shift?: string
  }): OvertimeAnalytics => {
    return {
      dayWiseDistribution: [],
      shiftWiseDistribution: [],
      publicHolidayOvertime: [],
      departmentSummary: [],
      employeeSummary: []
    };
  };

  const uploadWorkerTypeMetadata = async (file: File): Promise<{
    success: boolean, 
    message: string, 
    updatedCount?: number
  }> => {
    return {
      success: true,
      message: `Successfully processed worker type metadata`,
      updatedCount: 0
    };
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
      getCostAnalysisData,
      getAnalyticsSummary,
      getDepartmentComparison,
      getShiftOvertimeTrends,
      getResidencyData,
      refreshRequests,
      
      submitDepartmentOvertimeRequest: handleSubmitDepartmentRequest,
      approveOvertimeRequestAsVP: handleApproveAsVP,
      getEmployeeOvertimeCompliance: getCompliance,
      getDepartmentEmployees,
      getOvertimeAnalytics,
      checkEmployeeOvertimeEligibility: checkEligibility,
      uploadWorkerTypeMetadata
    }}>
      {children}
    </OvertimeContext.Provider>
  )
}

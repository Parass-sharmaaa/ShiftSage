
import { useCallback } from 'react'
import { OvertimeRequest, User, Shift, EmployeeOvertimeCompliance, OvertimeAnalytics } from '@/types'
import { filterUserRequests, filterDepartmentRequests, filterPendingRequests } from '../utils/filterUtils'
import { calculateDashboardStats, calculateOvertimeByDepartment, calculateOvertimeTrend } from "../utils/dashboardUtils"
import { getProductivityMetrics, getAnalyticsSummary, getDepartmentComparison, 
  getShiftOvertimeTrends, getResidencyData, getOvertimeAnalytics } from "../utils/analyticsUtils"
import { checkEmployeeOvertimeEligibility, getEmployeeOvertimeCompliance, 
  getEmployeeMonthlyOvertimeHours } from '../utils/eligibilityUtils'
import { getShifts as getAvailableShifts } from '../utils/shiftUtils'

export function useOvertimeDataRetrieval(
  user: User | null,
  overtimeRequests: OvertimeRequest[],
  employees: User[],
  shifts: Shift[]
) {
  // Basic request retrieval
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

  // Dashboard stats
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

  // Employee data
  const checkEligibility = useCallback((employeeId: string, hours: number) => {
    const employee = employees.find(emp => emp.id === employeeId);
    return checkEmployeeOvertimeEligibility(employee, employeeId, hours, overtimeRequests);
  }, [employees, overtimeRequests]);

  const getCompliance = useCallback((employeeId: string): EmployeeOvertimeCompliance => {
    const employee = employees.find(emp => emp.id === employeeId);
    return getEmployeeOvertimeCompliance(employee, employeeId, overtimeRequests);
  }, [employees, overtimeRequests]);

  const getMonthlyOvertimeHours = useCallback((employeeId: string, month: number, year: number): number => {
    return getEmployeeMonthlyOvertimeHours(employeeId, month, year, overtimeRequests);
  }, [overtimeRequests])

  // Employee retrieval
  const getDepartmentEmployees = useCallback((departmentId: string): User[] => {
    return employees.filter(emp => emp.department === departmentId);
  }, [employees])

  const getAllEmployees = useCallback((): User[] => {
    return employees;
  }, [employees])

  // Shift data
  const getShifts = useCallback((): Shift[] => {
    return getAvailableShifts(shifts);
  }, [shifts])

  return {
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
    getOvertimeAnalytics,
    checkEmployeeOvertimeEligibility: checkEligibility,
    getEmployeeOvertimeCompliance: getCompliance,
    getDepartmentEmployees,
    getAllEmployees,
    getShifts,
    getEmployeeMonthlyOvertimeHours: getMonthlyOvertimeHours
  }
}

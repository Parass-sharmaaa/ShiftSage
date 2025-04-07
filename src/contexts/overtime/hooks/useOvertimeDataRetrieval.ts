import { useState, useMemo } from 'react'
import { User, OvertimeRequest, Shift } from '@/types'
import { calculateDashboardStats, calculateOvertimeByDepartment, calculateOvertimeTrend } from '../utils/dashboardUtils'
import { getProductivityMetrics, getDepartmentComparison, getShiftOvertimeTrends, getResidencyData, getAnalyticsSummary, getOvertimeAnalytics } from '../utils/analyticsUtils'

export function useOvertimeDataRetrieval(
  user: User | null,
  overtimeRequests: OvertimeRequest[],
  employees: User[],
  shifts: Shift[]
) {
  // Get user's own requests
  const getUserRequests = () => {
    if (!user) return []
    return overtimeRequests.filter(req => req.employeeId === user.id)
  }
  
  // Get pending requests that the current user needs to approve
  const getPendingRequests = () => {
    if (!user) return []
    
    // For department heads, filter by department
    if (user.role === 'department_head') {
      return overtimeRequests.filter(req => 
        req.status === 'pending' && 
        req.department === user.department
      )
    }
    
    // For admins and plant managers, show all pending
    if (['plant_manager', 'super_admin', 'app_owner'].includes(user.role)) {
      return overtimeRequests.filter(req => req.status === 'pending')
    }
    
    return []
  }
  
  // Get requests for user's department
  const getDepartmentRequests = () => {
    if (!user || !user.department) return []
    return overtimeRequests.filter(req => req.department === user.department)
  }
  
  // Get single request by ID
  const getOvertimeRequestById = (id: string) => {
    return overtimeRequests.find(req => req.id === id) || null
  }
  
  // Get dashboard statistics
  const getDashboardStats = () => {
    return calculateDashboardStats(overtimeRequests)
  }
  
  // Get overtime by department
  const getOvertimeByDepartment = () => {
    return calculateOvertimeByDepartment(overtimeRequests)
  }
  
  // Get overtime trend
  const getOvertimeTrend = () => {
    return calculateOvertimeTrend(overtimeRequests)
  }
  
  // Other analytics methods
  const getProductivityMetricsData = () => getProductivityMetrics()
  const getDepartmentComparisonData = () => getDepartmentComparison()
  const getShiftOvertimeTrendsData = () => getShiftOvertimeTrends()
  const getResidencyDataValues = () => getResidencyData()
  
  // Get analytics summary
  const getAnalyticsSummaryData = () => getAnalyticsSummary()
  
  // Calculate monthly overtime hours for an employee
  const getEmployeeMonthlyOvertimeHours = (employeeId: string, month: number, year: number) => {
    const requests = overtimeRequests.filter(req => {
      if (req.employeeId !== employeeId || req.status !== 'approved') {
        return false
      }
      
      const date = new Date(req.date)
      return date.getMonth() + 1 === month && date.getFullYear() === year
    })
    
    return requests.reduce((total, req) => total + req.hours, 0)
  }
  
  // Get all employees that report to the current user
  const getDepartmentEmployees = (departmentId: string) => {
    return employees.filter(emp => emp.department === departmentId)
  }
  
  // Get all employees
  const getAllEmployees = () => {
    return employees
  }
  
  // Get all shifts
  const getShifts = () => {
    return shifts
  }
  
  // Check if an employee is eligible for overtime
  const checkEmployeeOvertimeEligibility = (employeeId: string, hours: number) => {
    // Basic implementation - in reality would check against company policies
    const currentMonthHours = getEmployeeMonthlyOvertimeHours(
      employeeId, 
      new Date().getMonth() + 1, 
      new Date().getFullYear()
    )
    
    // VP approval required if exceeds 104 hours
    const requiresVPApproval = (currentMonthHours + hours) > 104
    
    return { requiresVPApproval }
  }
  
  return {
    getUserRequests,
    getPendingRequests,
    getDepartmentRequests,
    getOvertimeRequestById,
    getDashboardStats,
    getOvertimeByDepartment,
    getOvertimeTrend,
    getProductivityMetrics: getProductivityMetricsData,
    getDepartmentComparison: getDepartmentComparisonData,
    getShiftOvertimeTrends: getShiftOvertimeTrendsData,
    getResidencyData: getResidencyDataValues,
    getAnalyticsSummary: getAnalyticsSummaryData,
    getEmployeeMonthlyOvertimeHours,
    getDepartmentEmployees,
    getAllEmployees,
    getShifts,
    checkEmployeeOvertimeEligibility
  }
}

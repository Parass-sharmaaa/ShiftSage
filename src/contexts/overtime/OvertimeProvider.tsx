import React, { createContext, useState, ReactNode, useEffect, useCallback, useMemo } from 'react'
import { OvertimeRequest, OvertimeStatus, EmployeeOvertimeCompliance, WorkerType, User, OvertimeAnalytics, Shift } from '@/types'
import { useAuth } from '../AuthContext'
import { OvertimeContextType } from './OvertimeContextTypes'
import { toast } from "sonner"
import { supabase } from "@/integrations/supabase/client"
import { mapDbRoleToUserRole, mapDbShiftToAppShift } from '@/utils/mappingUtils'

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
  getShifts as getAvailableShifts
} from './utils/shiftUtils'

// Use memoization for expensive operations
export const OvertimeContext = createContext<OvertimeContextType | undefined>(undefined)

export function OvertimeProvider({ children }: { children: ReactNode }) {
  const [overtimeRequests, setOvertimeRequests] = useState<OvertimeRequest[]>([])
  const [employees, setEmployees] = useState<User[]>([])
  const [shifts, setShifts] = useState<Shift[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const { user } = useAuth()

  // Fetch data when user changes
  useEffect(() => {
    if (user) {
      handleFetchOvertimeRequests()
      handleFetchEmployees()
      handleFetchShifts()
    }
  }, [user])

  // Fetch overtime requests from Supabase
  const handleFetchOvertimeRequests = useCallback(async () => {
    if (!user) return

    try {
      setLoading(true)
      setError(null)
      
      const { data, error } = await supabase
        .from('overtime_requests')
        .select('*')
      
      if (error) {
        throw error
      }
      
      // Map database fields to our app model
      const mappedRequests: OvertimeRequest[] = (data || []).map(item => ({
        id: item.id,
        employeeId: item.employee_id,
        employeeName: item.employee_name,
        department: item.department,
        date: item.date,
        hours: item.hours,
        startTime: item.start_time,
        endTime: item.end_time,
        justification: item.justification,
        status: item.status as OvertimeStatus,
        submittedAt: item.submitted_at,
        updatedAt: item.updated_at,
        approverId: item.approver_id,
        approverName: item.approver_name,
        approverComment: item.approver_comment
      }))
      
      setOvertimeRequests(mappedRequests)
      console.log('Loaded overtime requests from Supabase:', mappedRequests.length)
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

  // Fetch employees from Supabase
  const handleFetchEmployees = useCallback(async () => {
    if (!user) return

    try {
      setLoading(true)
      
      const { data, error } = await supabase
        .from('employees')
        .select('*')
      
      if (error) {
        throw error
      }
      
      // Transform the data to match the User type
      const mappedEmployees: User[] = (data || []).map(emp => ({
        id: emp.id,
        name: `${emp.first_name} ${emp.last_name}`,
        firstName: emp.first_name,
        lastName: emp.last_name,
        email: emp.email,
        role: mapDbRoleToUserRole(emp.role),
        department: emp.department,
        shift: emp.shift,
        position: emp.position,
        workerType: (emp.worker_type || 'full_time') as WorkerType,
        isActive: emp.status === 'Active',
        overtimeHours: 0 // We now calculate this from the employee_overtime_hours table
      }))
      
      setEmployees(mappedEmployees)
      console.log('Loaded employees from Supabase:', mappedEmployees.length)
    } catch (error) {
      console.error('Error loading employees:', error)
      toast.error('Failed to load employees')
    } finally {
      setLoading(false)
    }
  }, [user])

  // Fetch shifts from Supabase
  const handleFetchShifts = useCallback(async () => {
    if (!user) return

    try {
      const { data, error } = await supabase
        .from('shifts')
        .select('*')
      
      if (error) {
        throw error
      }
      
      // Map database shifts to our app model
      const mappedShifts: Shift[] = (data || []).map(shift => ({
        id: shift.id,
        name: shift.name,
        startTime: shift.start_time,
        endTime: shift.end_time
      }))
      
      setShifts(mappedShifts)
      console.log('Loaded shifts from Supabase:', mappedShifts.length)
    } catch (error) {
      console.error('Error loading shifts:', error)
      toast.error('Failed to load shifts')
    }
  }, [user])

  const refreshRequests = useCallback(async () => {
    await handleFetchOvertimeRequests()
  }, [handleFetchOvertimeRequests])

  // Request management functions
  const approveOvertimeRequest = useCallback(async (requestId: string, comment: string): Promise<boolean> => {
    try {
      const { data: updatedRequest, error } = await supabase
        .from('overtime_requests')
        .update({
          status: 'approved' as OvertimeStatus,
          approver_id: user?.id,
          approver_name: user?.name || user?.email,
          approver_comment: comment,
          updated_at: new Date().toISOString()
        })
        .eq('id', requestId)
        .select()

      if (error) {
        throw error
      }

      // Map database response to app model
      const mappedRequest: OvertimeRequest = {
        id: updatedRequest[0].id,
        employeeId: updatedRequest[0].employee_id,
        employeeName: updatedRequest[0].employee_name,
        department: updatedRequest[0].department,
        date: updatedRequest[0].date,
        hours: updatedRequest[0].hours,
        startTime: updatedRequest[0].start_time,
        endTime: updatedRequest[0].end_time,
        justification: updatedRequest[0].justification,
        status: updatedRequest[0].status as OvertimeStatus,
        submittedAt: updatedRequest[0].submitted_at,
        updatedAt: updatedRequest[0].updated_at,
        approverId: updatedRequest[0].approver_id,
        approverName: updatedRequest[0].approver_name,
        approverComment: updatedRequest[0].approver_comment
      }

      // Update the local state
      setOvertimeRequests(prev => 
        prev.map(req => req.id === requestId ? mappedRequest : req)
      )

      return true
    } catch (error) {
      console.error('Error approving request:', error)
      toast.error('Failed to approve request')
      return false
    }
  }, [user])

  const rejectOvertimeRequest = useCallback(async (requestId: string, comment: string): Promise<boolean> => {
    try {
      const { data: updatedRequest, error } = await supabase
        .from('overtime_requests')
        .update({
          status: 'rejected' as OvertimeStatus,
          approver_id: user?.id,
          approver_name: user?.name || user?.email,
          approver_comment: comment,
          updated_at: new Date().toISOString()
        })
        .eq('id', requestId)
        .select()

      if (error) {
        throw error
      }

      // Map database response to app model
      const mappedRequest: OvertimeRequest = {
        id: updatedRequest[0].id,
        employeeId: updatedRequest[0].employee_id,
        employeeName: updatedRequest[0].employee_name,
        department: updatedRequest[0].department,
        date: updatedRequest[0].date,
        hours: updatedRequest[0].hours,
        startTime: updatedRequest[0].start_time,
        endTime: updatedRequest[0].end_time,
        justification: updatedRequest[0].justification,
        status: updatedRequest[0].status as OvertimeStatus,
        submittedAt: updatedRequest[0].submitted_at,
        updatedAt: updatedRequest[0].updated_at,
        approverId: updatedRequest[0].approver_id,
        approverName: updatedRequest[0].approver_name,
        approverComment: updatedRequest[0].approver_comment
      }

      // Update the local state
      setOvertimeRequests(prev => 
        prev.map(req => req.id === requestId ? mappedRequest : req)
      )

      return true
    } catch (error) {
      console.error('Error rejecting request:', error)
      toast.error('Failed to reject request')
      return false
    }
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
    async (request: Omit<OvertimeRequest, 'id' | 'employeeId' | 'employeeName' | 'status' | 'submittedAt'>): Promise<boolean> => {
      try {
        if (!user) return false

        const newRequest = {
          employee_id: user.id,
          employee_name: user.name || user.email,
          department: user.department || '',
          date: request.date,
          hours: request.hours,
          justification: request.justification,
          status: 'pending' as OvertimeStatus,
          start_time: request.startTime,
          end_time: request.endTime
        }

        const { data, error } = await supabase
          .from('overtime_requests')
          .insert(newRequest)
          .select()

        if (error) {
          throw error
        }

        // Map DB response to app model
        const mappedRequest: OvertimeRequest = {
          id: data[0].id,
          employeeId: data[0].employee_id,
          employeeName: data[0].employee_name,
          department: data[0].department,
          date: data[0].date,
          hours: data[0].hours,
          startTime: data[0].start_time,
          endTime: data[0].end_time,
          justification: data[0].justification,
          status: data[0].status as OvertimeStatus,
          submittedAt: data[0].submitted_at
        }

        // Update local state
        setOvertimeRequests(prev => [...prev, mappedRequest])
        return true
      } catch (error) {
        console.error('Error submitting request:', error)
        toast.error('Failed to submit overtime request')
        return false
      }
    }, 
    [user]
  )

  // Modified checkEligibility function to return the correct type
  const checkEligibility = useCallback((employeeId: string, hours: number) => {
    const employee = employees.find(emp => emp.id === employeeId);
    return checkEmployeeOvertimeEligibility(employee, employeeId, hours, overtimeRequests);
  }, [employees, overtimeRequests]);

  const getCompliance = useCallback((employeeId: string): EmployeeOvertimeCompliance => {
    const employee = employees.find(emp => emp.id === employeeId);
    return getEmployeeOvertimeCompliance(employee, employeeId, overtimeRequests);
  }, [employees, overtimeRequests]);

  const getDepartmentEmployees = useCallback((departmentId: string): User[] => {
    return employees.filter(emp => emp.department === departmentId);
  }, [employees])

  const getAllEmployees = useCallback((): User[] => {
    return employees;
  }, [employees])

  const getShifts = useCallback((): Shift[] => {
    return getAvailableShifts(shifts);
  }, [shifts])

  const getMonthlyOvertimeHours = useCallback((employeeId: string, month: number, year: number): number => {
    return getEmployeeMonthlyOvertimeHours(employeeId, month, year, overtimeRequests);
  }, [overtimeRequests])

  const handleSubmitDepartmentRequest = useCallback(
    async (requests: Array<Omit<OvertimeRequest, 'id' | 'status' | 'submittedAt' | 'submittedById' | 'submittedByName'>>): Promise<boolean> => {
      try {
        if (!user) return false

        // Format requests for Supabase
        const formattedRequests = requests.map(req => ({
          employee_id: req.employeeId,
          employee_name: req.employeeName,
          department: req.department || '',
          date: req.date,
          hours: req.hours,
          justification: req.justification,
          status: 'pending' as OvertimeStatus,
          start_time: req.startTime,
          end_time: req.endTime
        }))

        const { data, error } = await supabase
          .from('overtime_requests')
          .insert(formattedRequests)
          .select()

        if (error) {
          throw error
        }

        // Map DB response to app model
        const mappedRequests: OvertimeRequest[] = (data || []).map(item => ({
          id: item.id,
          employeeId: item.employee_id,
          employeeName: item.employee_name,
          department: item.department,
          date: item.date,
          hours: item.hours,
          startTime: item.start_time,
          endTime: item.end_time,
          justification: item.justification,
          status: item.status as OvertimeStatus,
          submittedAt: item.submitted_at
        }))

        // Update local state
        setOvertimeRequests(prev => [...prev, ...mappedRequests])
        return true
      } catch (error) {
        console.error('Error submitting department requests:', error)
        toast.error('Failed to submit department overtime requests')
        return false
      }
    },
    [user]
  )

  const handleApproveAsVP = useCallback(async (requestId: string, comment: string): Promise<boolean> => {
    // Similar to approveOvertimeRequest but with VP-specific logic
    return approveOvertimeRequest(requestId, comment);
  }, [approveOvertimeRequest])

  const uploadWorkerTypeMetadata = useCallback(async (file: File) => {
    try {
      // Process the file contents
      const reader = new FileReader();
      
      // Create a promise that resolves when the file is read
      const fileData = await new Promise<string>((resolve, reject) => {
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.onerror = (e) => reject(e);
        reader.readAsText(file);
      });
      
      // Parse CSV or other format
      const rows = fileData.split('\n').filter(row => row.trim());
      const workerTypes = rows.map(row => {
        const [name, description] = row.split(',').map(col => col.trim());
        return { name, description };
      }).filter(wt => wt.name); // Filter out invalid rows
      
      // Insert into database
      const { data, error } = await supabase
        .from('worker_types')
        .insert(workerTypes)
        .select();
        
      if (error) throw error;
      
      return {
        success: true,
        message: `Successfully processed ${data.length} worker types`,
        updatedCount: data.length
      }
    } catch (error) {
      console.error('Error uploading worker type metadata:', error);
      return {
        success: false,
        message: `Error processing worker type metadata: ${error}`,
        updatedCount: 0
      }
    }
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

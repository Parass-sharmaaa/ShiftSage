
import { useState, useCallback, useEffect } from 'react'
import { OvertimeRequest, User, Shift, OvertimeStatus } from '@/types'
import { useAuth } from '../../AuthContext'
import { supabase } from "@/integrations/supabase/client"
import { mapDbRoleToUserRole, mapDbShiftToAppShift } from '@/utils/mappingUtils'
import { toast } from "sonner"

export function useOvertimeData() {
  const [overtimeRequests, setOvertimeRequests] = useState<OvertimeRequest[]>([])
  const [employees, setEmployees] = useState<User[]>([])
  const [shifts, setShifts] = useState<Shift[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const { user } = useAuth()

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
        status: item.status as OvertimeStatus, // Properly cast to OvertimeStatus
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
        if (error.code === '42501' && error.message.includes('permission denied')) {
          console.warn('Permission denied for employees table. Using empty employee list as fallback.')
          setEmployees([])
          return
        }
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
        workerType: (emp.worker_type || 'full_time'),
        isActive: emp.status === 'Active',
        overtimeHours: 0
      }))
      
      setEmployees(mappedEmployees)
      console.log('Loaded employees from Supabase:', mappedEmployees.length)
    } catch (error) {
      console.error('Error loading employees:', error)
      // Don't show toast for this error since it's properly handled in the UI
      // Use mock data or empty array instead
      setEmployees([])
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
        if (error.code === '42501' && error.message.includes('permission denied')) {
          console.warn('Permission denied for shifts table. Using empty shifts list as fallback.')
          setShifts([])
          return
        }
        throw error
      }
      
      // Map database shifts to our app model
      const mappedShifts: Shift[] = (data || []).map(shift => 
        mapDbShiftToAppShift(shift)
      )
      
      setShifts(mappedShifts)
      console.log('Loaded shifts from Supabase:', mappedShifts.length)
    } catch (error) {
      console.error('Error loading shifts:', error)
      // Don't show toast for this error since it's properly handled in the UI
      // Use mock data or empty array instead
      setShifts([])
    }
  }, [user])

  // Fetch data when user changes
  useEffect(() => {
    if (user) {
      handleFetchOvertimeRequests()
      handleFetchEmployees()
      handleFetchShifts()
    }
  }, [user, handleFetchOvertimeRequests, handleFetchEmployees, handleFetchShifts])

  const refreshRequests = useCallback(async () => {
    await handleFetchOvertimeRequests()
  }, [handleFetchOvertimeRequests])

  return {
    overtimeRequests,
    setOvertimeRequests,
    employees,
    shifts,
    loading,
    error,
    refreshRequests,
    user
  }
}

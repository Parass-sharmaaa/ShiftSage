
import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/auth"
import { OvertimeRequest, User, Shift } from "@/types"
import { supabase } from "@/integrations/supabase/client"
import { safeLog, safeErrorLog } from "@/utils/logging"

/**
 * Base hook for overtime data fetching and state management
 */
export const useOvertimeBase = () => {
  const [overtimeRequests, setOvertimeRequests] = useState<OvertimeRequest[]>([])
  const [employees, setEmployees] = useState<User[]>([])
  const [shifts, setShifts] = useState<Shift[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { user } = useAuth()
  
  useEffect(() => {
    fetchOvertimeRequests()
    fetchEmployees()
    fetchShifts()
  }, [user?.id])
  
  const fetchOvertimeRequests = async () => {
    setLoading(true)
    setError(null)
    
    try {
      if (!user?.id) {
        setError("User ID is missing")
        return
      }
      
      const { data, error } = await supabase
        .from('overtime_requests')
        .select('*')
        .order('submitted_at', { ascending: false })
      
      if (error) throw error
      
      const formattedRequests = data.map(req => ({
        ...req,
        employeeId: req.employee_id,
        employeeName: req.employee_name,
        startTime: req.start_time,
        endTime: req.end_time,
        submittedAt: req.submitted_at,
        updatedAt: req.updated_at,
        vpApprovalRequired: req.vp_approval_required,
        approverId: req.approver_id,
        approverName: req.approver_name,
        approverComment: req.approver_comment
      }))
      
      setOvertimeRequests(formattedRequests)
      
    } catch (err) {
      safeErrorLog("OvertimeBase", err, "Error fetching overtime requests")
      setError("Failed to fetch overtime requests")
    } finally {
      setLoading(false)
    }
  }
  
  const fetchEmployees = async () => {
    try {
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .order('first_name')
      
      if (error) throw error
      
      const formattedEmployees = data.map(emp => ({
        id: emp.id,
        name: `${emp.first_name} ${emp.last_name}`,
        firstName: emp.first_name,
        lastName: emp.last_name,
        email: emp.email,
        role: emp.role as any,
        department: emp.department,
        position: emp.position,
        shift: emp.shift,
        status: emp.status,
        residency: emp.residency,
        isActive: emp.status === 'Active'
      }))
      
      setEmployees(formattedEmployees)
      
    } catch (err) {
      safeErrorLog("OvertimeBase", err, "Error fetching employees")
    }
  }
  
  const fetchShifts = async () => {
    try {
      const { data, error } = await supabase
        .from('shifts')
        .select('*')
        .order('name')
      
      if (error) throw error
      
      if (data) {
        const formattedShifts: Shift[] = data.map(shift => ({
          id: shift.id,
          name: shift.name,
          start_time: shift.start_time,
          end_time: shift.end_time,
          startTime: shift.start_time, // Add the camelCase aliases
          endTime: shift.end_time,     // Add the camelCase aliases
          company_id: shift.company_id
        }))
        setShifts(formattedShifts)
      }
      
    } catch (err) {
      safeErrorLog("OvertimeBase", err, "Error fetching shifts")
    }
  }

  const refreshRequests = async () => {
    await fetchOvertimeRequests()
  }
  
  return {
    overtimeRequests,
    setOvertimeRequests,
    employees,
    shifts,
    loading,
    error,
    refreshRequests,
    user,
  }
}

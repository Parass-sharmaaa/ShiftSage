import { useState, useEffect, useCallback } from "react"
import { useAuth } from "@/contexts/auth"
import { OvertimeRequest, User } from "@/types"
import { supabase } from "@/integrations/supabase/client"
import { safeErrorLog } from "@/utils/logging"
import { toast } from "sonner"
import { getValidColumnName, formatEmployeeName } from '@/utils/supabaseHelpers'

/**
 * Base hook for overtime data fetching and state management
 */
export const useOvertimeBase = () => {
  const [overtimeRequests, setOvertimeRequests] = useState<OvertimeRequest[]>([])
  const [employees, setEmployees] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { user } = useAuth()
  
  const fetchOvertimeRequests = useCallback(async () => {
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
  }, [user?.id])
  
  const fetchEmployees = useCallback(async () => {
    try {
      // Skip fetching if no user is authenticated
      if (!user) {
        setEmployees([]);
        return;
      }
      setLoading(true);
      const { data, error } = await supabase
        .from("employees")
        .select("*")
        .order(getValidColumnName('employees', 'first_name'));
      if (error) {
        toast.error(`Failed to load employees: ${error.message}`);
        setError("Failed to fetch employees");
        setEmployees([]);
        return;
      }
      if (!data || data.length === 0) {
        setEmployees([]);
        return;
      }
      // Format employee data for the dropdown
      const formattedEmployees = data.map((emp) => ({
        id: emp.id,
        value: emp.id,
        label: formatEmployeeName(emp),
        name: formatEmployeeName(emp),
        email: emp.email,
        firstName: emp.first_name,
        lastName: emp.last_name,
        department: emp.department,
        role: emp.role || "employee",
        position: emp.position,
        workerType: emp.worker_type,
        shift: emp.shift,
        companyId: emp.company_id,
        companyName: emp.company_name,
        status: emp.status,
        residency: emp.residency
      }));
      setEmployees(formattedEmployees);
    } catch (err) {
      toast.error("Failed to load employees. See console for details.");
      setError("Error loading employees");
      setEmployees([]);
    } finally {
      setLoading(false);
    }
  }, [user])
  
  const getAllEmployees = async () => {
    await fetchEmployees();
    return employees;
  }
  
  const getDepartmentEmployees = async (department: string) => {
    await fetchEmployees();
    const departmentEmployees = employees.filter(emp => emp.department === department);
    return departmentEmployees;
  }
  
  const refreshRequests = async () => {
    await fetchOvertimeRequests()
  }
  
  useEffect(() => {
    fetchEmployees()
    fetchOvertimeRequests()
  }, [fetchEmployees, fetchOvertimeRequests])
  
  return {
    overtimeRequests,
    setOvertimeRequests,
    employees,
    loading,
    error,
    refreshRequests,
    user,
    getAllEmployees,
    getDepartmentEmployees,
    fetchEmployees,
  }
}
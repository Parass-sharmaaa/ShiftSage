
import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/auth"
import { OvertimeRequest, OvertimeByDepartment, DepartmentComparison, ResidencyData, User } from "@/types"
import { toast } from "sonner"
import { supabase } from "@/integrations/supabase/client"

interface ShiftTrend {
  shift: string;
  overtimeHours: number;
}

interface Metrics {
  name: string;
  value: number;
}

export const useOvertimeData = () => {
  const [overtimeRequests, setOvertimeRequests] = useState<OvertimeRequest[]>([])
  const [employees, setEmployees] = useState<User[]>([])
  const [shifts, setShifts] = useState<any[]>([])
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
      
      // Transform data to match the expected format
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
      console.log(`Fetched ${formattedRequests.length} overtime requests`)
      
    } catch (err) {
      console.error("Error fetching overtime requests:", err)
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
      
      // Transform data to match expected format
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
      console.log(`Fetched ${formattedEmployees.length} employees`)
      
    } catch (err) {
      console.error("Error fetching employees:", err)
    }
  }
  
  const fetchShifts = async () => {
    try {
      const { data, error } = await supabase
        .from('shifts')
        .select('*')
        .order('name')
      
      if (error) throw error
      
      setShifts(data)
      console.log(`Fetched ${data.length} shifts`)
      
    } catch (err) {
      console.error("Error fetching shifts:", err)
    }
  }
  
  const refreshRequests = async () => {
    await fetchOvertimeRequests()
  }
  
  const submitOvertimeRequest = async (employeeId: string, request: any): Promise<boolean> => {
    setLoading(true)
    setError(null)
    
    try {
      if (!user?.id) {
        setError("User ID is missing")
        return false
      }
      
      // Prepare request data
      const requestData = {
        employee_id: employeeId,
        employee_name: user.name || 'Unknown',
        department: user.department || 'Unknown',
        date: request.date,
        hours: request.hours,
        start_time: request.startTime,
        end_time: request.endTime,
        justification: request.justification,
        status: 'pending',
        submitted_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        vp_approval_required: request.hours > 20
      }
      
      const { data, error } = await supabase
        .from('overtime_requests')
        .insert(requestData)
        .select()
      
      if (error) throw error
      
      // Update local state with new request
      if (data && data.length > 0) {
        const newRequest = {
          ...data[0],
          employeeId: data[0].employee_id,
          employeeName: data[0].employee_name,
          startTime: data[0].start_time,
          endTime: data[0].end_time,
          submittedAt: data[0].submitted_at,
          updatedAt: data[0].updated_at,
          vpApprovalRequired: data[0].vp_approval_required
        }
        
        setOvertimeRequests(prevRequests => [newRequest, ...prevRequests])
      }
      
      toast.success("Request submitted successfully!")
      return true
      
    } catch (err) {
      console.error("Error submitting overtime request:", err)
      setError("Failed to submit overtime request")
      return false
    } finally {
      setLoading(false)
    }
  }
  
  const approveOvertimeRequest = async (requestId: string, reason: string): Promise<boolean> => {
    setLoading(true)
    setError(null)
    
    try {
      const updateData = {
        status: 'approved', 
        approver_comment: reason,
        approver_id: user?.id,
        approver_name: user?.name,
        updated_at: new Date().toISOString()
      }
      
      const { error } = await supabase
        .from('overtime_requests')
        .update(updateData)
        .eq('id', requestId)
      
      if (error) throw error
      
      // Update local state
      setOvertimeRequests(prevRequests =>
        prevRequests.map(req =>
          req.id === requestId ? { 
            ...req, 
            status: 'approved', 
            approverComment: reason,
            approverId: user?.id,
            approverName: user?.name,
            updatedAt: new Date().toISOString()
          } : req
        )
      )
      
      return true
      
    } catch (err) {
      console.error("Error approving overtime request:", err)
      setError("Failed to approve overtime request")
      return false
    } finally {
      setLoading(false)
    }
  }

  const approveOvertimeRequestAsVP = async (requestId: string, reason: string): Promise<boolean> => {
    // This is similar to approveOvertimeRequest, but could have additional logic
    return approveOvertimeRequest(requestId, reason);
  }
  
  const rejectOvertimeRequest = async (requestId: string, reason: string): Promise<boolean> => {
    setLoading(true)
    setError(null)
    
    try {
      const updateData = {
        status: 'rejected', 
        approver_comment: reason,
        approver_id: user?.id,
        approver_name: user?.name,
        updated_at: new Date().toISOString()
      }
      
      const { error } = await supabase
        .from('overtime_requests')
        .update(updateData)
        .eq('id', requestId)
      
      if (error) throw error
      
      // Update local state
      setOvertimeRequests(prevRequests =>
        prevRequests.map(req =>
          req.id === requestId ? { 
            ...req, 
            status: 'rejected', 
            approverComment: reason,
            approverId: user?.id,
            approverName: user?.name,
            updatedAt: new Date().toISOString()
          } : req
        )
      )
      
      return true
      
    } catch (err) {
      console.error("Error rejecting overtime request:", err)
      setError("Failed to reject overtime request")
      return false
    } finally {
      setLoading(false)
    }
  }
  
  const getOvertimeRequestById = (id: string) => {
    return overtimeRequests.find(request => request.id === id) || null
  }
  
  const getUserRequests = () => {
    if (!user) return []
    return overtimeRequests.filter(request => request.employeeId === user.id)
  }
  
  const getPendingRequests = () => {
    if (user?.role === 'super_admin') {
      return overtimeRequests.filter(request => request.status === 'pending_vp_approval' || request.vpApprovalRequired)
    }
    return overtimeRequests.filter(request => request.status === 'pending')
  }
  
  const getDepartmentRequests = () => {
    if (!user) return []
    return overtimeRequests.filter(request => request.department === user.department)
  }
  
  const getDashboardStats = () => {
    const userRequests = getUserRequests()
    const totalRequests = userRequests.length
    const pendingRequests = userRequests.filter(req => req.status === 'pending').length
    const approvedRequests = userRequests.filter(req => req.status === 'approved').length
    const rejectedRequests = userRequests.filter(req => req.status === 'rejected').length
    
    const totalHours = userRequests.reduce((sum, req) => sum + req.hours, 0)
    const approvedHours = userRequests.filter(req => req.status === 'approved').reduce((sum, req) => sum + req.hours, 0)
    
    return {
      totalRequests,
      pendingRequests,
      approvedRequests,
      rejectedRequests,
      totalHours,
      approvedHours
    }
  }
  
  const getOvertimeByDepartment = (): OvertimeByDepartment[] => {
    const departmentData: { [key: string]: number } = {}
    let totalHours = 0;
    
    overtimeRequests.forEach(request => {
      if (departmentData[request.department]) {
        departmentData[request.department] += request.hours
      } else {
        departmentData[request.department] = request.hours
      }
      totalHours += request.hours;
    })
    
    return Object.entries(departmentData).map(([department, hours]) => ({
      department,
      hours,
      percentage: totalHours > 0 ? (hours / totalHours) * 100 : 0
    }))
  }
  
  const getOvertimeTrend = () => {
    const monthlyData: { [key: string]: number } = {}
    
    overtimeRequests.forEach(request => {
      const month = new Date(request.date).toLocaleString('default', { month: 'long' })
      if (monthlyData[month]) {
        monthlyData[month] += request.hours
      } else {
        monthlyData[month] = request.hours
      }
    })
    
    return Object.entries(monthlyData).map(([month, hours]) => ({
      name: month,
      value: hours
    }))
  }

  const getProductivityMetrics = async (): Promise<Metrics[]> => {
    // This could be fetched from a database in the future
    return [
      { name: 'Efficiency', value: 85 },
      { name: 'Accuracy', value: 92 },
      { name: 'On-Time Delivery', value: 98 },
    ];
  };
  
  const getDepartmentComparison = (): DepartmentComparison[] => {
    // Calculate from real data
    const deptData: { [key: string]: { hours: number, employees: number } } = {}
    
    // Count employees per department
    employees.forEach(emp => {
      if (!emp.department) return
      
      if (!deptData[emp.department]) {
        deptData[emp.department] = { hours: 0, employees: 0 }
      }
      
      deptData[emp.department].employees += 1
    })
    
    // Sum overtime hours per department
    overtimeRequests.forEach(req => {
      if (!req.department) return
      
      if (!deptData[req.department]) {
        deptData[req.department] = { hours: 0, employees: 0 }
      }
      
      deptData[req.department].hours += req.hours
    })
    
    return Object.entries(deptData).map(([department, data]) => ({
      department,
      hours: data.hours,
      perEmployee: data.employees > 0 ? data.hours / data.employees : 0
    }))
  };
  
  const getShiftOvertimeTrends = (): ShiftTrend[] => {
    // Calculate overtime by shift from real employee and request data
    const shiftData: { [key: string]: number } = {}
    
    overtimeRequests.forEach(req => {
      const employee = employees.find(emp => emp.id === req.employeeId)
      if (!employee || !employee.shift) return
      
      if (!shiftData[employee.shift]) {
        shiftData[employee.shift] = 0
      }
      
      shiftData[employee.shift] += req.hours
    })
    
    return Object.entries(shiftData).map(([shift, overtimeHours]) => ({
      shift,
      overtimeHours
    }))
  };
  
  const getResidencyData = (): ResidencyData[] => {
    let residentHours = 0
    let nonResidentHours = 0
    let totalHours = 0
    
    // Calculate overtime hours by residency status
    overtimeRequests.forEach(req => {
      const employee = employees.find(emp => emp.id === req.employeeId)
      if (!employee) return
      
      if (employee.residency === 'Resident') {
        residentHours += req.hours
      } else {
        nonResidentHours += req.hours
      }
      
      totalHours += req.hours
    })
    
    return [
      { 
        category: 'Resident', 
        value: residentHours, 
        percentage: totalHours > 0 ? (residentHours / totalHours) * 100 : 0, 
        color: '#4CAF50' 
      },
      { 
        category: 'Non-Resident', 
        value: nonResidentHours, 
        percentage: totalHours > 0 ? (nonResidentHours / totalHours) * 100 : 0, 
        color: '#2196F3' 
      },
    ];
  };

  const checkEmployeeOvertimeEligibility = async (employeeId: string, hours: number) => {
    try {
      // Get company settings for max overtime
      const { data: settingsData } = await supabase
        .from('company_settings')
        .select('max_overtime_hours')
        .limit(1)
      
      const maxOvertime = settingsData && settingsData[0]?.max_overtime_hours || 40
      
      return { requiresVPApproval: hours > maxOvertime / 2 };
    } catch (error) {
      console.error("Error checking overtime eligibility:", error)
      return { requiresVPApproval: hours > 20 }; // Default fallback
    }
  };

  const getDepartmentEmployees = (departmentId: string) => {
    return employees.filter(employee => employee.department === departmentId);
  };

  const getAllEmployees = () => {
    return employees;
  };

  const getShifts = () => {
    return shifts;
  };
  
  return {
    overtimeRequests,
    setOvertimeRequests,
    employees,
    shifts,
    loading,
    error,
    refreshRequests,
    user,
    getOvertimeRequestById,
    getUserRequests,
    getPendingRequests,
    getDepartmentRequests,
    getDashboardStats,
    getOvertimeByDepartment,
    getOvertimeTrend,
    getProductivityMetrics,
    getDepartmentComparison,
    getShiftOvertimeTrends,
    getResidencyData,
    getDepartmentEmployees,
    getAllEmployees,
    getShifts,
    checkEmployeeOvertimeEligibility
  }
}

import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/auth"
import { OvertimeRequest, OvertimeByDepartment, DepartmentComparison, ResidencyData, User } from "@/types"
import { toast } from "sonner"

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
  }, [user?.id])
  
  const fetchOvertimeRequests = async () => {
    setLoading(true)
    setError(null)
    
    try {
      if (!user?.id) {
        setError("User ID is missing")
        return
      }
      
      const mockRequests: OvertimeRequest[] = [
        {
          id: '1',
          employee_id: '1',
          employee_name: 'John Doe',
          department: 'Engineering',
          date: '2023-04-15',
          hours: 4,
          start_time: '17:00',
          end_time: '21:00',
          justification: 'Project deadline',
          status: 'pending',
          submitted_at: '2023-04-10T10:30:00Z',
          updated_at: '2023-04-10T10:30:00Z',
          vp_approval_required: false,
          employeeId: '1',
          employeeName: 'John Doe',
          startTime: '17:00',
          endTime: '21:00',
          submittedAt: '2023-04-10T10:30:00Z',
          updatedAt: '2023-04-10T10:30:00Z',
          vpApprovalRequired: false,
          approver_id: null,
          approver_name: null,
          approver_comment: null
        }
      ]
      
      setOvertimeRequests(mockRequests)
    } catch (err) {
      console.error("Unexpected error:", err)
      setError("Failed to fetch overtime requests")
    } finally {
      setLoading(false)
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
      
      const newRequest = {
        ...request,
        employeeId,
        id: Math.random().toString(36).substring(2, 11),
        employeeName: user.name || 'Unknown',
        department: user.department || 'Unknown',
        status: 'pending' as const,
        submittedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      
      setOvertimeRequests(prevRequests => [newRequest, ...prevRequests])
      toast.success("Request submitted successfully!")
      return true
      
    } catch (err) {
      console.error("Unexpected error:", err)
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
      setOvertimeRequests(prevRequests =>
        prevRequests.map(req =>
          req.id === requestId ? { 
            ...req, 
            status: 'approved' as const, 
            approverComment: reason,
            approverId: user?.id,
            approverName: user?.name,
            updatedAt: new Date().toISOString()
          } : req
        )
      )
      return true
    } catch (err) {
      console.error("Unexpected error:", err)
      setError("Failed to approve overtime request")
      return false
    } finally {
      setLoading(false)
    }
  }

  const approveOvertimeRequestAsVP = async (requestId: string, reason: string): Promise<boolean> => {
    setLoading(true)
    setError(null)
    
    try {
      setOvertimeRequests(prevRequests =>
        prevRequests.map(req =>
          req.id === requestId ? { 
            ...req, 
            status: 'approved' as const, 
            approverComment: reason,
            approverId: user?.id,
            approverName: user?.name,
            updatedAt: new Date().toISOString()
          } : req
        )
      )
      return true
    } catch (err) {
      console.error("Unexpected error:", err)
      setError("Failed to approve overtime request")
      return false
    } finally {
      setLoading(false)
    }
  }
  
  const rejectOvertimeRequest = async (requestId: string, reason: string): Promise<boolean> => {
    setLoading(true)
    setError(null)
    
    try {
      setOvertimeRequests(prevRequests =>
        prevRequests.map(req =>
          req.id === requestId ? { 
            ...req, 
            status: 'rejected' as const, 
            approverComment: reason,
            approverId: user?.id,
            approverName: user?.name,
            updatedAt: new Date().toISOString()
          } : req
        )
      )
      return true
    } catch (err) {
      console.error("Unexpected error:", err)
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

  const getProductivityMetrics = (): Metrics[] => {
    return [
      { name: 'Efficiency', value: 85 },
      { name: 'Accuracy', value: 92 },
      { name: 'On-Time Delivery', value: 98 },
    ];
  };
  
  const getDepartmentComparison = (): DepartmentComparison[] => {
    return [
      { department: 'Production', hours: 120, perEmployee: 8 },
      { department: 'Engineering', hours: 85, perEmployee: 6 },
      { department: 'Quality Control', hours: 60, perEmployee: 4 },
    ];
  };
  
  const getShiftOvertimeTrends = (): ShiftTrend[] => {
    return [
      { shift: 'Morning', overtimeHours: 45 },
      { shift: 'Afternoon', overtimeHours: 60 },
      { shift: 'Night', overtimeHours: 30 },
    ];
  };
  
  const getResidencyData = (): ResidencyData[] => {
    return [
      { category: 'Resident', value: 90, percentage: 66.7, color: '#4CAF50' },
      { category: 'Non-Resident', value: 45, percentage: 33.3, color: '#2196F3' },
    ];
  };

  const checkEmployeeOvertimeEligibility = (employeeId: string, hours: number) => {
    return { requiresVPApproval: hours > 20 };
  };

  const getDepartmentEmployees = (departmentId: string) => {
    return employees.filter((employee: any) => employee.department === departmentId);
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

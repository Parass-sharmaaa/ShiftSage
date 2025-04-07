
import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/auth"
import { OvertimeRequest, OvertimeStats, OvertimeByDepartment, Metrics, DepartmentComparison, ShiftTrend, ResidencyData } from "@/types"
import { toast } from "sonner"

export const useOvertimeData = () => {
  const [overtimeRequests, setOvertimeRequests] = useState<OvertimeRequest[]>([])
  const [employees, setEmployees] = useState([])
  const [shifts, setShifts] = useState([])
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
      
      // Mock data for now - in a real app this would come from Supabase or another API
      const mockRequests = [
        {
          id: '1',
          employeeId: '1',
          employeeName: 'John Doe',
          department: 'Engineering',
          date: '2023-04-15',
          hours: 4,
          startTime: '17:00',
          endTime: '21:00',
          justification: 'Project deadline',
          status: 'pending' as const,
          submittedAt: '2023-04-10T10:30:00Z',
          updatedAt: '2023-04-10T10:30:00Z',
          vpApprovalRequired: false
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
  
  const submitOvertimeRequest = async (request: Omit<OvertimeRequest, 'id' | 'status' | 'submittedAt'>): Promise<boolean> => {
    setLoading(true)
    setError(null)
    
    try {
      if (!user?.id) {
        setError("User ID is missing")
        return false
      }
      
      // Mock successful submission
      const newRequest = {
        ...request,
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
      // Mock successful approval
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
      // Mock successful VP approval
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
      // Mock successful rejection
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
  
  const getOvertimeByDepartment = () => {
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
    // Mock data for productivity metrics
    return [
      { name: 'Efficiency', value: 85 },
      { name: 'Accuracy', value: 92 },
      { name: 'On-Time Delivery', value: 98 },
    ];
  };
  
  const getDepartmentComparison = (): DepartmentComparison[] => {
    // Mock data for department comparison
    return [
      { department: 'Production', hours: 120, perEmployee: 8, overtimeHours: 120 },
      { department: 'Engineering', hours: 85, perEmployee: 6, overtimeHours: 85 },
      { department: 'Quality Control', hours: 60, perEmployee: 4, overtimeHours: 60 },
    ];
  };
  
  const getShiftOvertimeTrends = (): ShiftTrend[] => {
    // Mock data for shift overtime trends
    return [
      { shift: 'Morning', overtimeHours: 45 },
      { shift: 'Afternoon', overtimeHours: 60 },
      { shift: 'Night', overtimeHours: 30 },
    ];
  };
  
  const getResidencyData = (): ResidencyData[] => {
    // Mock data for residency data
    return [
      { category: 'Resident', value: 90, percentage: 66.7, residency: 'Resident', overtimeHours: 90 },
      { category: 'Non-Resident', value: 45, percentage: 33.3, residency: 'Non-Resident', overtimeHours: 45 },
    ];
  };

  // Function to check employee eligibility for overtime
  const checkEmployeeOvertimeEligibility = (employeeId: string, hours: number) => {
    return { requiresVPApproval: hours > 20 };
  };

  // Function to get department employees
  const getDepartmentEmployees = (departmentId: string) => {
    return employees.filter((employee: any) => employee.department === departmentId);
  };

  // Function to get all employees
  const getAllEmployees = () => {
    return employees;
  };

  // Function to get shifts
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
    submitOvertimeRequest,
    approveOvertimeRequest,
    rejectOvertimeRequest,
    refreshRequests,
    approveOvertimeRequestAsVP,
    checkEmployeeOvertimeEligibility,
    getDepartmentEmployees,
    getAllEmployees,
    getShifts
  }
}

import { useState, useEffect } from "react"
import { useSupabase } from "@/hooks/useSupabase"
import { OvertimeRequest, OvertimeStats, OvertimeByDepartment, Metrics, DepartmentComparison, ShiftTrend, ResidencyData } from "@/types"
import { useAuth } from "@/contexts/auth"
import { toast } from "sonner"

export const useOvertimeData = () => {
  const [overtimeRequests, setOvertimeRequests] = useState<OvertimeRequest[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { supabase } = useSupabase()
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
      
      const { data, error } = await supabase
        .from('overtime_requests')
        .select('*')
        .order('submitted_at', { ascending: false })
      
      if (error) {
        console.error("Supabase error:", error)
        setError(error.message)
      } else {
        setOvertimeRequests(data || [])
      }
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
      
      const { data, error } = await supabase
        .from('overtime_requests')
        .insert([
          {
            ...request,
            userId: user.id,
            employeeName: user.name,
            department: user.department,
            status: 'pending'
          }
        ])
        .select()
      
      if (error) {
        console.error("Supabase error:", error)
        setError(error.message)
        return false
      }
      
      if (data && data.length > 0) {
        setOvertimeRequests(prevRequests => [data[0], ...prevRequests])
        toast.success("Request submitted successfully!")
        return true
      } else {
        setError("Failed to submit overtime request")
        return false
      }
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
      const { error } = await supabase
        .from('overtime_requests')
        .update({ status: 'approved', approvalReason: reason })
        .eq('id', requestId)
      
      if (error) {
        console.error("Supabase error:", error)
        setError(error.message)
        return false
      }
      
      setOvertimeRequests(prevRequests =>
        prevRequests.map(req =>
          req.id === requestId ? { ...req, status: 'approved', approvalReason: reason } : req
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
      const { error } = await supabase
        .from('overtime_requests')
        .update({ status: 'approved', approvalReason: reason })
        .eq('id', requestId)
      
      if (error) {
        console.error("Supabase error:", error)
        setError(error.message)
        return false
      }
      
      setOvertimeRequests(prevRequests =>
        prevRequests.map(req =>
          req.id === requestId ? { ...req, status: 'approved', approvalReason: reason } : req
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
      const { error } = await supabase
        .from('overtime_requests')
        .update({ status: 'rejected', rejectionReason: reason })
        .eq('id', requestId)
      
      if (error) {
        console.error("Supabase error:", error)
        setError(error.message)
        return false
      }
      
      setOvertimeRequests(prevRequests =>
        prevRequests.map(req =>
          req.id === requestId ? { ...req, status: 'rejected', rejectionReason: reason } : req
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
  
  const getOvertimeRequestById = (id: string): OvertimeRequest | undefined => {
    return overtimeRequests.find(request => request.id === id)
  }
  
  const getUserRequests = (): OvertimeRequest[] => {
    if (!user) return []
    return overtimeRequests.filter(request => request.userId === user.id)
  }
  
  const getPendingRequests = (): OvertimeRequest[] => {
    if (user?.role === 'super_admin') {
      return overtimeRequests.filter(request => request.status === 'pending_vp_approval' || request.vpApprovalRequired)
    }
    return overtimeRequests.filter(request => request.status === 'pending')
  }
  
  const getDepartmentRequests = (): OvertimeRequest[] => {
    if (!user) return []
    return overtimeRequests.filter(request => request.department === user.department)
  }
  
  const getDashboardStats = (): OvertimeStats => {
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
    
    overtimeRequests.forEach(request => {
      if (departmentData[request.department]) {
        departmentData[request.department] += request.hours
      } else {
        departmentData[request.department] = request.hours
      }
    })
    
    return Object.entries(departmentData).map(([department, hours]) => ({
      department,
      hours
    }))
  }
  
  const getOvertimeTrend = (): { name: string; value: number }[] => {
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
      { department: 'Production', overtimeHours: 120 },
      { department: 'Engineering', overtimeHours: 85 },
      { department: 'Quality Control', overtimeHours: 60 },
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
      { residency: 'Resident', overtimeHours: 90 },
      { residency: 'Non-Resident', overtimeHours: 45 },
    ];
  };
  
  return {
    overtimeRequests,
    loading,
    error,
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
    approveOvertimeRequestAsVP
  }
}


import { User, OvertimeRequest, Shift } from '@/types'

export function useOvertimeDataRetrieval(
  user: User | null,
  overtimeRequests: OvertimeRequest[],
  employees: User[],
  shifts: Shift[]
) {
  // Get requests submitted by the current user
  const getUserRequests = () => {
    if (!user) return []
    
    return overtimeRequests.filter(request => request.employeeId === user.id)
  }
  
  // Get pending requests that need approval by current user
  const getPendingRequests = () => {
    if (!user) return []
    
    // If super admin or HR, they can see all pending requests
    if (['super_admin', 'hr', 'plant_manager'].includes(user.role)) {
      return overtimeRequests.filter(request => 
        request.status === 'pending' || request.status === 'pending_vp_approval'
      )
    }
    
    // Department heads only see their department's requests
    if (user.role === 'department_head' && user.department) {
      return overtimeRequests.filter(request => 
        (request.status === 'pending' || request.status === 'pending_vp_approval') && 
        request.department === user.department
      )
    }
    
    return []
  }
  
  // Get department specific requests
  const getDepartmentRequests = () => {
    if (!user || !user.department) return []
    
    // Super admins, HR, and plant managers see all requests
    if (['super_admin', 'hr', 'plant_manager'].includes(user.role)) {
      return overtimeRequests
    }
    
    // Department heads only see their department's requests
    return overtimeRequests.filter(request => request.department === user.department)
  }
  
  // Get a specific request by ID
  const getOvertimeRequestById = (id: string) => {
    return overtimeRequests.find(request => request.id === id) || null
  }
  
  // Dashboard statistics
  const getDashboardStats = () => {
    const relevantRequests = user?.role === 'department_head' ? getDepartmentRequests() : overtimeRequests
    
    const totalRequests = relevantRequests.length
    const pendingRequests = relevantRequests.filter(req => req.status === 'pending' || req.status === 'pending_vp_approval').length
    const approvedRequests = relevantRequests.filter(req => req.status === 'approved').length
    const rejectedRequests = relevantRequests.filter(req => req.status === 'rejected').length
    
    const totalHours = relevantRequests.reduce((sum, req) => sum + Number(req.hours), 0)
    const approvedHours = relevantRequests
      .filter(req => req.status === 'approved')
      .reduce((sum, req) => sum + Number(req.hours), 0)
    
    return {
      totalRequests,
      pendingRequests,
      approvedRequests,
      rejectedRequests,
      totalHours,
      approvedHours
    }
  }
  
  // Department breakdown
  const getOvertimeByDepartment = () => {
    const departments = [...new Set(overtimeRequests.map(req => req.department))]
    
    return departments.map(dept => {
      const deptRequests = overtimeRequests.filter(req => req.department === dept)
      const approvedRequests = deptRequests.filter(req => req.status === 'approved')
      
      const totalHours = deptRequests.reduce((sum, req) => sum + Number(req.hours), 0)
      const approvedHours = approvedRequests.reduce((sum, req) => sum + Number(req.hours), 0)
      
      return {
        department: dept,
        requestCount: deptRequests.length,
        totalHours,
        approvedHours,
        approvalRate: deptRequests.length > 0 ? approvedRequests.length / deptRequests.length : 0
      }
    })
  }
  
  // Overtime trend over time
  const getOvertimeTrend = () => {
    // This would typically analyze data by month
    // For now, returning mock data
    return [
      { month: 'Jan', hours: 120 },
      { month: 'Feb', hours: 150 },
      { month: 'Mar', hours: 200 },
      { month: 'Apr', hours: 180 },
      { month: 'May', hours: 220 },
      { month: 'Jun', hours: 250 }
    ]
  }
  
  // Productivity metrics
  const getProductivityMetrics = () => {
    return [
      { metric: 'Output per Hour', value: 85, change: 5 },
      { metric: 'Cost per Unit', value: 12.5, change: -2.3 },
      { metric: 'Quality Rating', value: 95, change: 1.2 }
    ]
  }
  
  // Department comparison
  const getDepartmentComparison = () => {
    const departments = [...new Set(overtimeRequests.map(req => req.department))]
    
    return departments.map(dept => ({
      department: dept,
      productivity: Math.floor(Math.random() * 30) + 70,  // Random value between 70-100
      overtime: Math.floor(Math.random() * 200) + 50      // Random value between 50-250
    }))
  }
  
  // Shift overtime trends
  const getShiftOvertimeTrends = () => {
    return shifts.map(shift => ({
      name: shift.name,
      hours: Math.floor(Math.random() * 500) + 100,
      employees: Math.floor(Math.random() * 20) + 5
    }))
  }
  
  // Residency data for analytics
  const getResidencyData = () => {
    return [
      { location: 'In City', count: 65 },
      { location: 'Suburbs', count: 25 },
      { location: 'Rural', count: 10 }
    ]
  }
  
  // Analytics summary
  const getAnalyticsSummary = () => {
    const totalHours = overtimeRequests.reduce((sum, req) => sum + Number(req.hours), 0)
    const averageHours = overtimeRequests.length > 0 ? totalHours / overtimeRequests.length : 0
    
    return {
      totalHours,
      averageHours,
      changePercent: 5.2  // Mock value
    }
  }
  
  // Get employee monthly overtime hours
  const getEmployeeMonthlyOvertimeHours = (employeeId: string, month: number, year: number) => {
    const employeeRequests = overtimeRequests.filter(req => {
      const reqDate = new Date(req.date)
      return (
        req.employeeId === employeeId &&
        req.status === 'approved' &&
        reqDate.getMonth() === month &&
        reqDate.getFullYear() === year
      )
    })
    
    return employeeRequests.reduce((sum, req) => sum + Number(req.hours), 0)
  }
  
  return {
    getUserRequests,
    getPendingRequests,
    getDepartmentRequests,
    getOvertimeRequestById,
    getDashboardStats,
    getOvertimeByDepartment,
    getOvertimeTrend,
    getProductivityMetrics,
    getDepartmentComparison,
    getShiftOvertimeTrends,
    getResidencyData,
    getAnalyticsSummary,
    getEmployeeMonthlyOvertimeHours
  }
}

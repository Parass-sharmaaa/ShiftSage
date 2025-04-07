
import { User, OvertimeRequest, Shift, DashboardStats, OvertimeByDepartment, AnalyticsSummary } from '@/types'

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
  const getDashboardStats = (): DashboardStats => {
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
  
  // Get overtime by department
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
  
  // Get overtime trend
  const getOvertimeTrend = () => {
    // Implementation would go here
    return []
  }
  
  // Get productivity metrics
  const getProductivityMetrics = () => {
    // Implementation would go here
    return []
  }
  
  // Get department comparison
  const getDepartmentComparison = () => {
    // Implementation would go here
    return []
  }
  
  // Get shift overtime trends
  const getShiftOvertimeTrends = () => {
    // Implementation would go here
    return []
  }
  
  // Get residency data
  const getResidencyData = () => {
    // Implementation would go here
    return []
  }
  
  // Get analytics summary
  const getAnalyticsSummary = (): AnalyticsSummary => {
    return {
      totalHours: 0,
      averageHours: 0,
      changePercent: 0
    }
  }
  
  // Calculate monthly overtime hours for an employee
  const getEmployeeMonthlyOvertimeHours = (_employeeId: string, _month: number, _year: number) => {
    // Implementation would go here
    return 0
  }
  
  // Get employees from a specific department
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
  
  // Check employee overtime eligibility
  const checkEmployeeOvertimeEligibility = (_employeeId: string, hours: number) => {
    return {
      requiresVPApproval: hours > 20
    }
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
    getEmployeeMonthlyOvertimeHours,
    getDepartmentEmployees,
    getAllEmployees,
    getShifts,
    checkEmployeeOvertimeEligibility
  }
}

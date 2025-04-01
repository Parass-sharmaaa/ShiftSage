
import { OvertimeRequest, OvertimeTrend, OvertimeByDepartment, DashboardStats, ProductivityMetric, CostAnalysisData, AnalyticsSummary, DepartmentComparison, ShiftOvertimeTrend, ResidencyData } from "@/types"
import { User } from "@/types"

// Filter requests by user ID
export const filterUserRequests = (requests: OvertimeRequest[], userId: string): OvertimeRequest[] => {
  return requests.filter(request => request.employeeId === userId)
}

// Filter requests by department
export const filterDepartmentRequests = (requests: OvertimeRequest[], department: string): OvertimeRequest[] => {
  return requests.filter(request => request.department === department)
}

// Filter pending requests based on user role and department
export const filterPendingRequests = (
  requests: OvertimeRequest[], 
  user: User
): OvertimeRequest[] => {
  if (!user) return []
  
  if (user.role === 'administrator' || user.role === 'senior_management') {
    return requests.filter(request => request.status === 'pending')
  }
  
  if (user.role === 'manager') {
    return requests.filter(
      request => request.status === 'pending' && request.department === user.department
    )
  }
  
  return []
}

// Calculate dashboard statistics based on filtered requests
export const calculateDashboardStats = (requests: OvertimeRequest[]): DashboardStats => {
  const totalRequests = requests.length
  const pendingRequests = requests.filter(r => r.status === 'pending').length
  const approvedRequests = requests.filter(r => r.status === 'approved').length
  const rejectedRequests = requests.filter(r => r.status === 'rejected').length
  
  const totalHours = requests.reduce((sum, r) => sum + r.hours, 0)
  const approvedHours = requests
    .filter(r => r.status === 'approved')
    .reduce((sum, r) => sum + r.hours, 0)
  
  // Calculate trend values (mock data for demonstration)
  // In a real app, you would compare with previous period data
  const totalHoursTrend = 5.8  // Sample value: 5.8% increase from last month
  const approvedHoursTrend = 3.2  // Sample value: 3.2% increase from last month
  
  return {
    totalRequests,
    pendingRequests,
    approvedRequests,
    rejectedRequests,
    totalHours,
    approvedHours,
    totalHoursTrend,
    approvedHoursTrend
  }
}

// Calculate overtime by department
export const calculateOvertimeByDepartment = (requests: OvertimeRequest[]): OvertimeByDepartment[] => {
  // Group overtime hours by department
  const departmentMap = new Map<string, number>()
  
  requests
    .filter(r => r.status === 'approved')
    .forEach(request => {
      const hours = departmentMap.get(request.department) || 0
      departmentMap.set(request.department, hours + request.hours)
    })
  
  const totalHours = Array.from(departmentMap.values()).reduce((sum, hours) => sum + hours, 0)
  
  return Array.from(departmentMap.entries()).map(([department, hours]) => ({
    department,
    hours,
    percentage: totalHours > 0 ? (hours / totalHours) * 100 : 0
  }))
}

// Calculate overtime trends
export const calculateOvertimeTrend = (requests: OvertimeRequest[]): OvertimeTrend[] => {
  const lastFiveWeeks: OvertimeTrend[] = []
  
  // Group approved requests by week
  const now = new Date()
  
  for (let i = 4; i >= 0; i--) {
    const weekStart = new Date(now)
    weekStart.setDate(now.getDate() - (i * 7))
    
    const weekFormatted = new Date(weekStart).toISOString().split('T')[0]
    
    // Sum hours for requests in this week
    const weeklyHours = requests
      .filter(r => r.status === 'approved')
      .filter(r => {
        const requestDate = new Date(r.date)
        const weekEnd = new Date(weekStart)
        weekEnd.setDate(weekStart.getDate() + 6)
        
        return requestDate >= weekStart && requestDate <= weekEnd
      })
      .reduce((sum, r) => sum + r.hours, 0)
    
    lastFiveWeeks.push({
      date: weekFormatted,
      hours: weeklyHours
    })
  }
  
  return lastFiveWeeks
}

// New utility functions for enhanced analytics

// Generate productivity metrics data
export const generateProductivityMetrics = (): ProductivityMetric[] => {
  // Mock data for productivity metrics
  return [
    { month: 'Jan', productivityIndex: 0.92, unitsProduced: 12500 },
    { month: 'Feb', productivityIndex: 0.95, unitsProduced: 12800 },
    { month: 'Mar', productivityIndex: 0.93, unitsProduced: 12600 },
    { month: 'Apr', productivityIndex: 0.94, unitsProduced: 12700 },
    { month: 'May', productivityIndex: 0.89, unitsProduced: 12200 },
    { month: 'Jun', productivityIndex: 0.87, unitsProduced: 12000 },
  ]
}

// Generate cost analysis data
export const generateCostAnalysisData = (): CostAnalysisData[] => {
  // Mock data for cost analysis
  return [
    { month: 'Jan', actualCost: 42000, budget: 40000, variance: 5.0 },
    { month: 'Feb', actualCost: 39000, budget: 40000, variance: -2.5 },
    { month: 'Mar', actualCost: 41000, budget: 40000, variance: 2.5 },
    { month: 'Apr', actualCost: 40000, budget: 40000, variance: 0 },
    { month: 'May', actualCost: 44000, budget: 40000, variance: 10.0 },
    { month: 'Jun', actualCost: 45231, budget: 40000, variance: 13.1 },
  ]
}

// Generate department comparison data
export const generateDepartmentComparison = (): DepartmentComparison[] => {
  // Mock data for department comparison with colors
  return [
    { department: 'Production', hours: 135, cost: 28350, perEmployee: 11.3, color: '#4F46E5' },
    { department: 'Logistics', hours: 95, cost: 19950, perEmployee: 9.5, color: '#38BDF8' },
    { department: 'Customer Service', hours: 75, cost: 15750, perEmployee: 6.8, color: '#8B5CF6' },
    { department: 'Warehouse', hours: 65, cost: 13650, perEmployee: 8.1, color: '#EC4899' },
    { department: 'Administration', hours: 45, cost: 9450, perEmployee: 5.6, color: '#F97316' },
    { department: 'Marketing', hours: 40, cost: 8400, perEmployee: 5.0, color: '#A3E635' },
  ]
}

// Generate shift overtime trends
export const generateShiftOvertimeTrends = (): ShiftOvertimeTrend[] => {
  // Mock data for shift overtime trends
  return [
    { month: 'Jan', morningShift: 120, afternoonShift: 150, nightShift: 180 },
    { month: 'Feb', morningShift: 110, afternoonShift: 140, nightShift: 165 },
    { month: 'Mar', morningShift: 130, afternoonShift: 155, nightShift: 175 },
    { month: 'Apr', morningShift: 125, afternoonShift: 145, nightShift: 170 },
    { month: 'May', morningShift: 140, afternoonShift: 160, nightShift: 190 },
    { month: 'Jun', morningShift: 150, afternoonShift: 170, nightShift: 195 },
  ]
}

// Generate residency data
export const generateResidencyData = (): ResidencyData[] => {
  // Mock data for residency analysis
  return [
    { category: 'Resident', value: 70, percentage: 70, color: '#4F46E5' },
    { category: 'Foreigner', value: 30, percentage: 30, color: '#38BDF8' },
  ]
}

// Generate analytics summary
export const generateAnalyticsSummary = (): AnalyticsSummary => {
  // Mock data for analytics summary
  return {
    totalOvertimeCost: 45231,
    totalOvertimeCostTrend: 19,
    avgOvertimeHoursPerEmployee: 8.2,
    avgOvertimeHoursTrend: 2.1,
    productivityIndex: 0.87,
    productivityIndexTrend: -3,
    overtimeApprovalRate: 78,
    overtimeApprovalRateTrend: 4
  }
}


import { OvertimeRequest, OvertimeTrend, OvertimeByDepartment, DashboardStats } from "@/types"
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

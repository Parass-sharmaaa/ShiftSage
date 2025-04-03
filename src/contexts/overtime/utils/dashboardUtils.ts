
import { OvertimeRequest, OvertimeByDepartment, OvertimeTrend, DashboardStats } from "@/types"

/**
 * Calculate dashboard statistics based on filtered overtime requests
 * @param requests - Array of overtime requests
 * @returns Dashboard statistics including totals and trends
 */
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
  const totalHoursTrend = 5.8
  const approvedHoursTrend = 3.2
  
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

/**
 * Calculate overtime distribution by department
 * @param requests - Array of overtime requests
 * @returns Department overtime distribution including percentages
 */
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

/**
 * Calculate overtime trends over the last five weeks
 * @param requests - Array of overtime requests
 * @returns Weekly overtime trend data
 */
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

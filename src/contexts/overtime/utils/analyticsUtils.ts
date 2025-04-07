
import { OvertimeRequest } from "@/types";
import { OvertimeByDepartment, OvertimeTrend, DashboardStats } from "@/types";

/**
 * Calculate dashboard statistics from request data
 * @param requests - Array of overtime requests
 * @returns Dashboard statistics including totals and trends
 */
export function calculateDashboardStats(requests: OvertimeRequest[]): DashboardStats {
  const totalRequests = requests.length;
  const pendingRequests = requests.filter(req => req.status === 'pending').length;
  const approvedRequests = requests.filter(req => req.status === 'approved').length;
  const rejectedRequests = requests.filter(req => req.status === 'rejected').length;
  
  const totalHours = requests.reduce((total, req) => total + req.hours, 0);
  const approvedHours = requests
    .filter(req => req.status === 'approved')
    .reduce((total, req) => total + req.hours, 0);
  
  return {
    totalRequests,
    pendingRequests,
    approvedRequests,
    rejectedRequests,
    totalHours,
    approvedHours
  };
}

/**
 * Calculate overtime distribution by department
 * @param requests - Array of overtime requests
 * @returns Department overtime distribution including percentages
 */
export function calculateOvertimeByDepartment(requests: OvertimeRequest[]): OvertimeByDepartment[] {
  const departmentMap = new Map<string, number>();
  
  requests
    .filter(r => r.status === 'approved')
    .forEach(request => {
      const hours = departmentMap.get(request.department) || 0;
      departmentMap.set(request.department, hours + request.hours);
    });
  
  const totalHours = Array.from(departmentMap.values()).reduce((sum, hours) => sum + hours, 0);
  
  return Array.from(departmentMap.entries()).map(([department, hours]) => ({
    department,
    hours,
    percentage: totalHours > 0 ? (hours / totalHours) * 100 : 0
  }));
}

/**
 * Calculate overtime trends over the last five weeks
 * @param requests - Array of overtime requests
 * @returns Weekly overtime trend data
 */
export function calculateOvertimeTrends(requests: OvertimeRequest[]): OvertimeTrend[] {
  const lastFiveWeeks: OvertimeTrend[] = [];
  
  const now = new Date();
  
  for (let i = 4; i >= 0; i--) {
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - (i * 7));
    
    const weekFormatted = new Date(weekStart).toISOString().split('T')[0];
    
    const weeklyHours = requests
      .filter(r => r.status === 'approved')
      .filter(r => {
        const requestDate = new Date(r.date);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        
        return requestDate >= weekStart && requestDate <= weekEnd;
      })
      .reduce((sum, r) => sum + r.hours, 0);
    
    lastFiveWeeks.push({
      date: weekFormatted,
      hours: weeklyHours
    });
  }
  
  return lastFiveWeeks;
}

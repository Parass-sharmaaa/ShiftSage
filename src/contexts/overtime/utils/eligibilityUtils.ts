
import { User } from "@/types";
import { OvertimeRequest } from "@/types";
import { calculateDashboardStats } from "./dashboardUtils";

export interface EmployeeOvertimeCompliance {
  withinMonthlyLimit: boolean;
  withinWeeklyLimit: boolean;
  eligibleForOvertime: boolean;
  statusMessage: string;
  overtimeHours: {
    approved: number;
    pending: number;
    total: number;
  };
}

export function checkEmployeeOvertimeEligibility(
  employee: User | undefined,
  employeeId: string,
  hours: number,
  overtimeRequests: OvertimeRequest[]
): boolean {
  // Filter requests for this employee
  const employeeRequests = overtimeRequests.filter(req => req.employeeId === employeeId);
  
  // Calculate current approved and pending hours
  const { approvedHours } = calculateDashboardStats(employeeRequests);
  const pendingHours = employeeRequests
    .filter(req => req.status === 'pending')
    .reduce((sum, req) => sum + req.hours, 0);
    
  // Check against limits
  const currentMonthApprovedHours = getEmployeeMonthlyOvertimeHours(
    employeeId, 
    new Date().getMonth() + 1, 
    new Date().getFullYear(),
    overtimeRequests
  );
  
  // Monthly limit check (default limit is 40 hours)
  const monthlyLimit = 40;
  if (currentMonthApprovedHours + hours > monthlyLimit) {
    return false;
  }
  
  // Weekly limit check (default limit is 15 hours)
  const weeklyLimit = 15;
  const currentWeekHours = getEmployeeWeeklyOvertimeHours(employeeId, overtimeRequests);
  if (currentWeekHours + hours > weeklyLimit) {
    return false;
  }
  
  return true;
}

export function getEmployeeOvertimeCompliance(
  employee: User | undefined,
  employeeId: string,
  overtimeRequests: OvertimeRequest[]
): EmployeeOvertimeCompliance {
  // Filter requests for this employee
  const employeeRequests = overtimeRequests.filter(req => req.employeeId === employeeId);
  
  // Calculate current approved hours
  const approvedRequests = employeeRequests.filter(req => req.status === 'approved');
  const approvedHours = approvedRequests.reduce((sum, req) => sum + req.hours, 0);
  
  // Calculate current pending hours
  const pendingRequests = employeeRequests.filter(req => req.status === 'pending');
  const pendingHours = pendingRequests.reduce((sum, req) => sum + req.hours, 0);
  
  // Calculate monthly and weekly hours
  const currentMonthHours = getEmployeeMonthlyOvertimeHours(
    employeeId, 
    new Date().getMonth() + 1, 
    new Date().getFullYear(),
    overtimeRequests
  );
  
  const currentWeekHours = getEmployeeWeeklyOvertimeHours(employeeId, overtimeRequests);
  
  // Check against limits
  const monthlyLimit = 40;
  const weeklyLimit = 15;
  
  const withinMonthlyLimit = currentMonthHours < monthlyLimit;
  const withinWeeklyLimit = currentWeekHours < weeklyLimit;
  
  // Determine eligibility
  const eligibleForOvertime = withinMonthlyLimit && withinWeeklyLimit;
  
  // Determine status message
  let statusMessage = "Eligible for overtime";
  if (!withinMonthlyLimit) {
    statusMessage = `Monthly limit reached (${currentMonthHours}/${monthlyLimit} hours)`;
  } else if (!withinWeeklyLimit) {
    statusMessage = `Weekly limit reached (${currentWeekHours}/${weeklyLimit} hours)`;
  }
  
  return {
    withinMonthlyLimit,
    withinWeeklyLimit,
    eligibleForOvertime,
    statusMessage,
    overtimeHours: {
      approved: approvedHours,
      pending: pendingHours,
      total: approvedHours + pendingHours
    }
  };
}

export function getEmployeeMonthlyOvertimeHours(
  employeeId: string,
  month: number,
  year: number,
  overtimeRequests: OvertimeRequest[]
): number {
  // Filter approved requests for this employee in the specific month/year
  const employeeRequests = overtimeRequests.filter(req => {
    if (req.employeeId !== employeeId || req.status !== 'approved') {
      return false;
    }
    
    const requestDate = new Date(req.date);
    return requestDate.getMonth() + 1 === month && requestDate.getFullYear() === year;
  });
  
  // Sum the hours
  return employeeRequests.reduce((sum, req) => sum + req.hours, 0);
}

function getEmployeeWeeklyOvertimeHours(
  employeeId: string,
  overtimeRequests: OvertimeRequest[]
): number {
  const now = new Date();
  const startOfWeek = new Date(now);
  
  // Adjust to the start of week (Sunday)
  const dayOfWeek = now.getDay();
  startOfWeek.setDate(now.getDate() - dayOfWeek);
  startOfWeek.setHours(0, 0, 0, 0);
  
  // Filter approved requests for this employee in the current week
  const employeeRequests = overtimeRequests.filter(req => {
    if (req.employeeId !== employeeId || req.status !== 'approved') {
      return false;
    }
    
    const requestDate = new Date(req.date);
    return requestDate >= startOfWeek;
  });
  
  // Sum the hours
  return employeeRequests.reduce((sum, req) => sum + req.hours, 0);
}

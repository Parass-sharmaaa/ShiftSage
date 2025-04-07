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
  // Add optional properties from the other interface definition
  employeeId?: string;
  employeeName?: string;
  department?: string;
  compliant?: boolean;
  currentMonthHours?: number;
  monthlyLimit?: number;
  weeklyHours?: number;
  weeklyLimit?: number;
  consecutiveDaysWorked?: number;
  maxConsecutiveDays?: number;
  lastRestDay?: string;
  requiredRestDays?: number;
  totalHoursThisMonth?: number;
  remainingHours?: number;
  workerType?: string;
  daysOffRemaining?: number;
}

export function checkEmployeeOvertimeEligibility(
  employee: User | undefined,
  employeeId: string,
  hours: number,
  overtimeRequests: OvertimeRequest[]
): { eligible: boolean; reason?: string; requiresVPApproval?: boolean } {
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
    return { 
      eligible: false,
      reason: `Monthly limit exceeded: ${currentMonthApprovedHours}/${monthlyLimit} hours already used this month.`
    };
  }
  
  // Weekly limit check (default limit is 15 hours)
  const weeklyLimit = 15;
  const currentWeekHours = getEmployeeWeeklyOvertimeHours(employeeId, overtimeRequests);
  if (currentWeekHours + hours > weeklyLimit) {
    return { 
      eligible: false,
      reason: `Weekly limit exceeded: ${currentWeekHours}/${weeklyLimit} hours already used this week.`
    };
  }
  
  // Special VP approval check (104 hours threshold)
  const annualLimit = 104;
  const currentYearHours = getEmployeeAnnualOvertimeHours(employeeId, overtimeRequests);
  if (currentYearHours + hours > annualLimit) {
    return { 
      eligible: true,
      reason: `This request exceeds the annual limit of ${annualLimit} hours and requires VP approval.`,
      requiresVPApproval: true
    };
  }
  
  // Employee is eligible with no special conditions
  return { eligible: true };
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
    },
    // Add more fields to match the expected interface
    monthlyLimit,
    weeklyLimit,
    currentMonthHours,
    weeklyHours: currentWeekHours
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

// Helper function to get weekly overtime hours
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

// Helper function to get annual overtime hours
function getEmployeeAnnualOvertimeHours(
  employeeId: string,
  overtimeRequests: OvertimeRequest[]
): number {
  const currentYear = new Date().getFullYear();
  
  // Filter approved requests for this employee in the current year
  const employeeRequests = overtimeRequests.filter(req => {
    if (req.employeeId !== employeeId || req.status !== 'approved') {
      return false;
    }
    
    const requestDate = new Date(req.date);
    return requestDate.getFullYear() === currentYear;
  });
  
  // Sum the hours
  return employeeRequests.reduce((sum, req) => sum + req.hours, 0);
}

export const checkOvertime104HourLimit = (
  currentMonthHours: number,
  requestedHours: number
): boolean => {
  const MAX_MONTHLY_HOURS = 104;
  return (currentMonthHours + requestedHours) <= MAX_MONTHLY_HOURS;
};

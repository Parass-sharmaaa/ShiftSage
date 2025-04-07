
import { User, OvertimeRequest } from '@/types';

// Function to check if an overtime request exceeds the 104 hour monthly limit
export function checkOvertime104HourLimit(
  user: User,
  approvedRequests: OvertimeRequest[],
  requestedHours: number,
  currentDate: Date = new Date(),
  requestDate?: Date
) {
  // Default to current month if no request date is provided
  const targetDate = requestDate || currentDate;
  const targetMonth = targetDate.getMonth();
  const targetYear = targetDate.getFullYear();
  
  // Filter approved requests for the current month and this employee
  const employeeApprovedRequestsThisMonth = approvedRequests.filter(req => {
    const reqDate = new Date(req.date);
    return (
      req.employeeId === user.id && 
      req.status === 'approved' &&
      reqDate.getMonth() === targetMonth &&
      reqDate.getFullYear() === targetYear
    );
  });
  
  // Calculate total approved hours for this month
  const currentMonthHours = employeeApprovedRequestsThisMonth.reduce(
    (total, req) => total + req.hours, 
    0
  );
  
  // Calculate total with the new request
  const totalHoursWithRequested = currentMonthHours + requestedHours;
  
  // Maximum allowed hours before needing VP approval
  const maxAllowedHours = 104;
  
  // Check if the total exceeds the limit
  const requiresVPApproval = totalHoursWithRequested > maxAllowedHours;
  
  return {
    requiresVPApproval,
    currentMonthHours,
    totalHoursWithRequested,
    maxAllowedHours
  };
}

// Function to check employee eligibility for overtime
export function checkEmployeeOvertimeEligibility(
  employee: User | undefined,
  employeeId: string,
  hours: number,
  overtimeRequests: OvertimeRequest[]
): { 
  eligible: boolean; 
  reason?: string; 
  requiresVPApproval?: boolean;
  currentMonthlyHours?: number;
  maxAllowedHours?: number;
} {
  // Check if employee exists
  if (!employee) {
    return { eligible: false, reason: 'Employee not found' };
  }

  // Check employee active status if available
  if (employee.isActive === false) {
    return { eligible: false, reason: 'Employee is not active' };
  }

  // Get current date
  const currentDate = new Date();
  
  // Check 104 hour monthly limit
  const overtime104Check = checkOvertime104HourLimit(
    employee,
    overtimeRequests,
    hours,
    currentDate
  );
  
  // Return final eligibility result
  return {
    eligible: true,
    requiresVPApproval: overtime104Check.requiresVPApproval,
    currentMonthlyHours: overtime104Check.currentMonthHours,
    maxAllowedHours: overtime104Check.maxAllowedHours
  };
}

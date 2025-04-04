import { OvertimeRequest, User, WorkerType, EmployeeOvertimeCompliance } from '@/types'

const MAX_OVERTIME_HOURS = 104;

export const checkEmployeeOvertimeEligibility = (
  employee: User | undefined,
  employeeId: string, 
  hours: number,
  overtimeRequests: OvertimeRequest[]
) => {
  if (!employee) {
    return { eligible: false, reason: 'Employee not found' };
  }
  
  // Check if we have preset overtime hours in the mock data
  const mockOvertimeHours = employee.overtimeHours || 0;
  
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();
  
  const thisMonthRequests = overtimeRequests.filter(req => {
    const requestDate = new Date(req.date);
    return req.employeeId === employeeId && 
      requestDate.getMonth() === currentMonth && 
      requestDate.getFullYear() === currentYear &&
      (req.status === 'approved' || req.status === 'pending');
  });
  
  const requestsHours = thisMonthRequests.reduce((sum, req) => sum + req.hours, 0);
  
  // Use the higher of mock data or calculated hours
  const totalHoursThisMonth = Math.max(mockOvertimeHours, requestsHours);
  const remainingHours = MAX_OVERTIME_HOURS - totalHoursThisMonth;
  
  // Check if this request will exceed the threshold
  if (totalHoursThisMonth > MAX_OVERTIME_HOURS || totalHoursThisMonth + hours > MAX_OVERTIME_HOURS) {
    return { 
      eligible: true, 
      requiresVPApproval: true,
      reason: `Employee has ${remainingHours.toFixed(1)} hours remaining before hitting the 104 hour limit. This request requires Super Admin approval.`
    };
  }
  
  const workerType = employee.workerType || 'local';
  // Calculate days off required based on worker type
  const daysOffRequired = workerType === 'local' ? 2 : 1;
  
  // Determine available days off - this is mocked for now
  // In a real app, you'd check the employee's schedule
  const availableDaysOff = daysOffRequired; // Mocked for this demo
  
  if (availableDaysOff < daysOffRequired) {
    return { 
      eligible: false, 
      reason: `Employee must have at least ${daysOffRequired} days off before working overtime.`
    };
  }
  
  return { eligible: true };
};

export const getEmployeeOvertimeCompliance = (
  employee: User | undefined,
  employeeId: string,
  overtimeRequests: OvertimeRequest[]
): EmployeeOvertimeCompliance => {
  if (!employee) {
    throw new Error('Employee not found');
  }
  
  // Check if we have preset overtime hours in the mock data
  const mockOvertimeHours = employee.overtimeHours || 0;
  
  const currentDate = new Date();
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();
  
  const thisMonthRequests = overtimeRequests.filter(req => {
    const requestDate = new Date(req.date);
    return req.employeeId === employeeId && 
      requestDate.getMonth() === currentMonth && 
      requestDate.getFullYear() === currentYear &&
      (req.status === 'approved' || req.status === 'pending');
  });
  
  const requestsHours = thisMonthRequests.reduce((sum, req) => sum + req.hours, 0);
  
  // Use the higher of mock data or calculated hours
  const totalHoursThisMonth = Math.max(mockOvertimeHours, requestsHours);
  const remainingHours = MAX_OVERTIME_HOURS - totalHoursThisMonth;
  
  // Handle worker type safely
  const workerTypeValue = employee.workerType || 'local';
  const daysOffRequired = workerTypeValue === 'local' ? 2 : 1;
  
  return {
    employeeId,
    employeeName: employee.name,
    department: employee.department,
    totalHoursThisMonth,
    remainingHours,
    workerType: workerTypeValue,
    daysOffRemaining: daysOffRequired
  };
};

/**
 * Get employee's overtime hours for a specific month and year
 * @param employeeId - Employee ID
 * @param month - Month (0-11)
 * @param year - Year
 * @param overtimeRequests - Array of overtime requests
 * @returns Total overtime hours for that month
 */
export const getEmployeeMonthlyOvertimeHours = (
  employeeId: string,
  month: number,
  year: number,
  overtimeRequests: OvertimeRequest[]
): number => {
  // Check if this employee has mock overtime hours
  const employee = mockEmployees.find(emp => emp.id === employeeId);
  const mockOvertimeHours = employee?.overtimeHours || 0;
  
  // If we're checking the current month and have mock data, use it
  const currentDate = new Date();
  if (month === currentDate.getMonth() && year === currentDate.getFullYear() && mockOvertimeHours > 0) {
    return mockOvertimeHours;
  }
  
  // Otherwise calculate from requests
  const monthRequests = overtimeRequests.filter(req => {
    const requestDate = new Date(req.date);
    return req.employeeId === employeeId && 
      requestDate.getMonth() === month && 
      requestDate.getFullYear() === year &&
      req.status === 'approved';  // Only count approved requests
  });
  
  return monthRequests.reduce((sum, req) => sum + req.hours, 0);
};

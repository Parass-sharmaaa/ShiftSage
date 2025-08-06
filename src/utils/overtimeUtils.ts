import { DashboardStats, OvertimeRequest, User } from "@/types"
import { supabase } from '@/integrations/supabase/client';
import { 
  isSaturday, 
  isAfter1PM, 
  isPublicHoliday, 
  isEffectivePublicHoliday,
  getWorkingHoursForShift,
  isOutsideWorkingHours
} from './dateTimeHelpers';

export function getMockDashboardStats(): DashboardStats {
  // Mock data for dashboard statistics
  return {
    totalRequests: 342,
    pendingRequests: 23,
    approvedRequests: 319,
    rejectedRequests: 5,
    totalHours: 1234.5,
    approvedHours: 126,
    totalHoursTrend: 8.5, // Use a valid property instead of approvedHoursTrend
  }
}

/**
 * Calculate the total overtime hours for an employee in a specific month
 * @param employeeId - The employee ID to calculate hours for
 * @param date - The date (YYYY-MM-DD) to determine the month
 * @param includeCurrentRequest - Whether to include the current request hours
 * @param currentRequestHours - Hours in the current request (if including)
 * @returns Total overtime hours for the month
 */
export async function calculateMonthlyOvertimeHours(
  employeeId: string,
  date: string,
  includeCurrentRequest = false,
  currentRequestHours = 0
): Promise<number> {
  try {
    // Extract the year and month from the date
    const [year, month] = date.split('-');
    const startDate = `${year}-${month}-01`;
    
    // Calculate the end date (last day of the month)
    const nextMonth = parseInt(month) === 12 ? '01' : String(parseInt(month) + 1).padStart(2, '0');
    const nextYear = parseInt(month) === 12 ? String(parseInt(year) + 1) : year;
    const endDate = `${nextYear}-${nextMonth}-01`;
    
    // Query only approved overtime requests for this employee in the specified month
    const { data } = await supabase
      .from('overtime_requests')
      .select('hours')
      .eq('employee_id', employeeId)
      .eq('status', 'approved') // Only count approved requests
      .gte('date', startDate)
      .lt('date', endDate);
    
    // Calculate the total approved hours
    let totalHours = data?.reduce((sum, request) => sum + parseFloat(String(request.hours)), 0) || 0;
    
    // Add current request hours if needed
    if (includeCurrentRequest) {
      totalHours += currentRequestHours;
    }
    
    return totalHours;
    
  } catch (error) {
    console.error('Error calculating monthly overtime hours:', error);
    return 0; // Return 0 as a fallback
  }
}

/**
 * Get the company's maximum overtime hours threshold
 * @param companyId - The company ID to get the threshold for
 * @returns The maximum overtime hours threshold
 */
export async function getCompanyOvertimeThreshold(companyId: string): Promise<number> {
  try {
    // First try to get from the specific company
    const { data: companyData } = await supabase
      .from('companies')
      .select('max_overtime_hours')
      .eq('id', companyId)
      .eq('is_deleted', false)
      .single();
    
    if (companyData?.max_overtime_hours !== undefined && companyData?.max_overtime_hours !== null) {
      return companyData.max_overtime_hours;
    }
    
    // If no specific company threshold, get the default from any active company
    const { data: defaultData } = await supabase
      .from('companies')
      .select('max_overtime_hours')
      .eq('is_deleted', false)
      .limit(1)
      .single();
    
    if (defaultData?.max_overtime_hours !== undefined && defaultData?.max_overtime_hours !== null) {
      return defaultData.max_overtime_hours;
    }
    
    return 104; // Default threshold as fallback
  } catch (error) {
    console.error('Error fetching overtime threshold:', error);
    return 104; // Default threshold as fallback
  }
}

/**
 * Determine the appropriate approver role based on total hours and company threshold
 * @param totalHours - The total overtime hours
 * @param threshold - The company's threshold for overtime
 * @returns The role who should approve ('plant_manager' or 'super_admin')
 */
export function determineApprover(totalHours: number, threshold: number): 'plant_manager' | 'super_admin' {
  return totalHours <= threshold ? 'plant_manager' : 'super_admin';
}

/**
 * Check if total overtime hours exceed the company threshold
 * @param totalHours - The total overtime hours
 * @param threshold - The company's threshold
 * @returns Boolean indicating if VP approval is required
 */
export function isVpApprovalRequired(totalHours: number, threshold: number): boolean {
  return totalHours > threshold;
}

/**
 * Calculate overtime hours with shift-based logic and working hours validation
 * @param startTime - Start time in HH:MM format
 * @param endTime - End time in HH:MM format
 * @param employee - Employee data including shift information
 * @param date - Date of the overtime request in YYYY-MM-DD format
 * @param companyId - Company ID for holiday checking
 * @returns Promise<Object> containing calculated hours and any validation errors
 */
export async function calculateShiftBasedOvertimeHours(
  startTime: string, 
  endTime: string, 
  employee: User | null, 
  date: string,
  companyId?: string
): Promise<{
  hours: number;
  error?: string;
  isAllowed: boolean;
  reason?: string;
}> {
  try {
    // Basic time validation first
    if (!startTime || !endTime) {
      return { hours: 0, error: 'Start and end times are required', isAllowed: false };
    }

    // Parse times into minutes since midnight
    const [startHour, startMin] = startTime.split(':').map(Number);
    const [endHour, endMin] = endTime.split(':').map(Number);

    // Validate time format
    if (
      isNaN(startHour) || isNaN(startMin) || isNaN(endHour) || isNaN(endMin) ||
      startHour < 0 || startHour > 23 || endHour < 0 || endHour > 23 ||
      startMin < 0 || startMin > 59 || endMin < 0 || endMin > 59
    ) {
      return { hours: 0, error: 'Invalid time format', isAllowed: false };
    }

    const startMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;

    // Calculate total minutes accounting for overnight shifts
    const totalMinutes = endMinutes >= startMinutes
      ? endMinutes - startMinutes  // Same day
      : (24 * 60 - startMinutes) + endMinutes;  // Overnight shift

    // Validate minimum duration (30 minutes)
    if (totalMinutes < 30) {
      return { hours: 0, error: 'Minimum overtime duration is 30 minutes', isAllowed: false };
    }

    // Validate maximum duration (24 hours)
    if (totalMinutes > 24 * 60) {
      return { hours: 0, error: 'Maximum overtime duration is 24 hours', isAllowed: false };
    }

    // Convert to hours with 1 decimal place precision
    const hours = Math.round((totalMinutes / 60) * 10) / 10;

    // Check if employee data is available
    if (!employee) {
      return { hours, isAllowed: true }; // Default to allowed if no employee data
    }

    // Check for effective public holiday (real holiday or weekend based on shift)
    const isEffectiveHoliday = await isEffectivePublicHoliday(date, employee.shift, companyId);
    if (isEffectiveHoliday) {
      return { hours, isAllowed: true };
    }

    // Get working hours for the employee's shift
    const workingHours = getWorkingHoursForShift(employee.shift, date);
    
    // Check if overtime request is outside working hours
    const isRequestOutsideWorkingHours = isOutsideWorkingHours(startTime, endTime, workingHours);
    
    if (!isRequestOutsideWorkingHours) {
      const shiftName = employee.shift === 'normal' ? 'normal' : `day${employee.shift.slice(-1)}`;
      return { 
        hours: 0, 
        isAllowed: false, 
        reason: `Overtime request overlaps with ${shiftName} shift working hours. Please schedule overtime outside your regular working hours.` 
      };
    }

    // Legacy shift-based logic (for backward compatibility)
    if (employee.shift === 'normal') {
      // Keep existing behavior (no changes)
      return { hours, isAllowed: true };
    } else if (employee.shift === 'day') {
      // Day shift logic (legacy - now replaced by working hours validation)
      if (isSaturday(date)) {
        // Only allow overtime on Saturdays if start time is after 1 PM
        if (!isAfter1PM(startTime)) {
          return { 
            hours: 0, 
            isAllowed: false, 
            reason: 'Day shift employees can only work overtime on Saturdays after 1 PM' 
          };
        }
      }
      // Allow overtime for day shift on other days
      return { hours, isAllowed: true };
    }

    // Default case: allow overtime
    return { hours, isAllowed: true };

  } catch (error) {
    console.error('Error calculating shift-based overtime hours:', error);
    return { hours: 0, error: 'Failed to calculate hours', isAllowed: false };
  }
}

/**
 * Calculate overtime hours between two times
 * If the total overtime for a day (all requests) reaches 8 hours or more, the latest request is reduced by 0.75 hours (break deduction).
 * @param startTime - Start time in 24-hour format (HH:mm)
 * @param endTime - End time in 24-hour format (HH:mm)
 * @returns Object containing calculated hours and any validation errors
 */
export function calculateOvertimeHours(startTime: string, endTime: string): {
  hours: number;
  error?: string;
} {
  try {
    if (!startTime || !endTime) {
      return { hours: 0, error: 'Start and end times are required' };
    }

    // Parse times into minutes since midnight
    const [startHour, startMin] = startTime.split(':').map(Number);
    const [endHour, endMin] = endTime.split(':').map(Number);

    // Validate time format
    if (
      isNaN(startHour) || isNaN(startMin) || isNaN(endHour) || isNaN(endMin) ||
      startHour < 0 || startHour > 23 || endHour < 0 || endHour > 23 ||
      startMin < 0 || startMin > 59 || endMin < 0 || endMin > 59
    ) {
      return { hours: 0, error: 'Invalid time format' };
    }

    const startMinutes = startHour * 60 + startMin;
    const endMinutes = endHour * 60 + endMin;

    // Calculate total minutes accounting for overnight shifts
    const totalMinutes = endMinutes >= startMinutes
      ? endMinutes - startMinutes  // Same day
      : (24 * 60 - startMinutes) + endMinutes;  // Overnight shift

    // Validate minimum duration (30 minutes)
    if (totalMinutes < 30) {
      return { hours: 0, error: 'Minimum overtime duration is 30 minutes' };
    }

    // Validate maximum duration (24 hours)
    if (totalMinutes > 24 * 60) {
      return { hours: 0, error: 'Maximum overtime duration is 24 hours' };
    }

    // Convert to hours with 1 decimal place precision
    const hours = Math.round((totalMinutes / 60) * 10) / 10;

    return { hours };
  } catch (error) {
    console.error('Error calculating overtime hours:', error);
    return { hours: 0, error: 'Failed to calculate hours' };
  }
}

/**
 * Check and update VP approval requirement based on total hours
 * @param employeeId - The employee ID
 * @param requestId - The request ID to update
 * @param date - The date of the request
 * @param hours - The hours in the current request
 * @returns Promise<{ requiresVpApproval: boolean, updatedRequest?: OvertimeRequest | null }> - Whether VP approval is required and the updated request
 */
export async function checkAndUpdateVpApprovalStatus(
  employeeId: string,
  requestId: string,
  date: string,
  hours: number
): Promise<{ requiresVpApproval: boolean; updatedRequest?: OvertimeRequest | null }> {
  try {
    // Get employee's company ID
    const { data: employeeData } = await supabase
      .from('employees')
      .select('company_id')
      .eq('id', employeeId)
      .single();
    
    if (!employeeData?.company_id) {
      console.error('No company ID found for employee:', employeeId);
      return { requiresVpApproval: false };
    }

    // Get company threshold
    const threshold = await getCompanyOvertimeThreshold(employeeData.company_id);
    
    // Calculate total hours (approved + current request)
    const totalHours = await calculateMonthlyOvertimeHours(
      employeeId,
      date,
      true, // Include current request
      hours
    );

    // Check if VP approval is required
    const requiresVpApproval = totalHours > threshold;

    // Update the request with the new VP approval status
    const { data: updatedRequest, error } = await supabase
      .from('overtime_requests')
      .update({
        vp_approval_required: requiresVpApproval,
        status: requiresVpApproval ? 'pending_vp_approval' : 'pending'
      })
      .eq('id', requestId)
      .select()
      .single();

    if (error) {
      console.error('Error updating VP approval status:', error);
      return { requiresVpApproval: false };
    }

    return { requiresVpApproval, updatedRequest };
  } catch (error) {
    console.error('Error checking VP approval status:', error);
    return { requiresVpApproval: false };
  }
}

/**
 * Constants for overtime calculations
 * BREAK_DEDUCTION - Standard break time (45 minutes) converted to decimal hours
 * FLOAT_COMPARISON_EPSILON - Small value used for floating point equality comparisons
 * to avoid precision errors when comparing values like 8.0 and 8.000001
 */
const BREAK_DEDUCTION = 0.75; // 45 minutes break deduction in decimal hours
const FLOAT_COMPARISON_EPSILON = 0.001; // Small value for floating point comparisons

/**
 * Helper function to compare floating point numbers with epsilon
 */
const isFloatEqual = (a: number, b: number): boolean => {
  return Math.abs(a - b) < FLOAT_COMPARISON_EPSILON;
};

/**
 * Calculate the correct stored value for a new overtime request, applying break deduction if total reaches 8 hours or more.
 * @param dailyRequests - Array of existing requests for the day (approved + pending)
 * @param newRequestHours - Hours in the new request
 * @param employee - Employee data including shift information
 * @param date - Date of the overtime request in YYYY-MM-DD format
 * @param companyId - Company ID for holiday checking
 * @returns Promise<{ storedHours: number, totalForDay: number }>
 */
export async function calculateBreakDeductedOvertime(
  dailyRequests: { hours: number; status: string }[],
  newRequestHours: number,
  employee?: User | null,
  date?: string,
  companyId?: string
): Promise<{ storedHours: number; totalForDay: number }> {
  // Use precise calculation with fixed decimal places
  const totalExisting = Math.round(dailyRequests.reduce((sum, req) => {
    return sum + (Number(req.hours) || 0);
  }, 0) * 100) / 100;
  
  const newHours = Math.round(Number(newRequestHours) * 100) / 100;
  const sum = Math.round((totalExisting + newHours) * 100) / 100;
  
  // Global override: Effective public holidays - no break deduction
  if (date && companyId && employee) {
    const isEffectiveHoliday = await isEffectivePublicHoliday(date, employee.shift, companyId);
    if (isEffectiveHoliday) {
      return { storedHours: newHours, totalForDay: sum };
    }
  }
  
  // Legacy override: Public holidays (for backward compatibility)
  if (date && companyId) {
    const isHoliday = await isPublicHoliday(date, companyId);
    if (isHoliday) {
      return { storedHours: newHours, totalForDay: sum };
    }
  }
  
  // Break deduction logic - now based on flexible shift configuration
  // This should be updated to use the shift's break_hrs from the database
  if (sum >= 8) {
    const breakDeduction = employee?.shift === 'day' ? 1.0 : BREAK_DEDUCTION;
    const storedHours = Math.max(Math.round((newHours - breakDeduction) * 100) / 100, 0);
    return { 
      storedHours, 
      totalForDay: Math.round((sum - (newHours - storedHours)) * 100) / 100
    };
  }
  
  return { storedHours: newHours, totalForDay: sum };
}

import { DashboardStats } from "@/types"
import { supabase } from '@/integrations/supabase/client';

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
    
    // Query all overtime requests for this employee in the specified month
    const { data, error } = await supabase
      .from('overtime_requests')
      .select('hours')
      .eq('employee_id', employeeId)
      .gte('date', startDate)
      .lt('date', endDate);
    
    if (error) {
      throw error;
    }
    
    // Calculate the total hours
    let totalHours = data?.reduce((sum, request) => sum + parseFloat(String(request.hours)), 0) || 0;
    
    // Add current request hours if needed
    if (includeCurrentRequest) {
      totalHours += currentRequestHours;
    }
    
    return totalHours;
    
  } catch (error) {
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
    const { data, error } = await supabase
      .from('companies')
      .select('max_overtime_hours')
      .eq('id', companyId)
      .single();
    
    if (error) {
      return 104; // Default threshold
    }
    
    return data?.max_overtime_hours || 104; // Return company threshold or default
  } catch (error) {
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

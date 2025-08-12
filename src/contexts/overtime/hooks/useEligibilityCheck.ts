import { OvertimeRequest, User } from '@/types'
import { supabase } from '@/integrations/supabase/client'
import { toast } from 'sonner'
import { calculateShiftBasedOvertimeHours } from '@/utils/overtimeUtils'


/**
 * Hook for checking employee overtime eligibility with shift-based logic
 */
export const useEligibilityCheck = (overtimeRequests: OvertimeRequest[]) => {
  const checkEmployeeOvertimeEligibility = async (
    employeeId: string, 
    hours: number, 
    employee?: User | null,
    date?: string,
    startTime?: string,
    endTime?: string,
    companyId?: string
  ) => {
    try {
      // Working hours validation
      if (employee && date && startTime && endTime) {
        const shiftValidation = await calculateShiftBasedOvertimeHours(startTime, endTime, employee, date, companyId);
        
        if (!shiftValidation.isAllowed) {
          return { 
            requiresVPApproval: false, 
            maxAllowedHours: 0,
            isAllowed: false,
            reason: shiftValidation.reason || 'Overtime not allowed for this shift and time'
          };
        }
      }

      // Default max overtime hours if we can't query the database
      let maxOvertime = 104;
      
      try {
        const { data, error } = await supabase
          .from('companies')
          .select('max_overtime_hours')
          .eq('is_deleted', false)
          .limit(1)
        
        if (error) {
          throw error;
        }
        
        if (data && data[0]?.max_overtime_hours) {
          maxOvertime = data[0].max_overtime_hours;
        }
      } catch {
        // Continue with default maxOvertime
      }
      
      // Calculate monthly hours from context data to avoid another query
      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();
      
      const currentEmployeeRequests = overtimeRequests.filter(req => 
        req.employeeId === employeeId && req.status === 'approved'
      );
      
      const monthlyHours = currentEmployeeRequests.reduce((total, req) => {
        const reqDate = new Date(req.date);
        if (reqDate.getMonth() === currentMonth && reqDate.getFullYear() === currentYear) {
          return total + req.hours;
        }
        return total;
      }, 0);
      
      return { 
        requiresVPApproval: (monthlyHours + hours) > maxOvertime,
        currentMonthlyHours: monthlyHours,
        maxAllowedHours: maxOvertime,
        isAllowed: true
      };
    } catch {
      toast.error("Error checking overtime eligibility");
      // Return default values conforming to the expected type
      return { requiresVPApproval: false, maxAllowedHours: 0, isAllowed: true };
    }
  };
  
  return { checkEmployeeOvertimeEligibility };
};

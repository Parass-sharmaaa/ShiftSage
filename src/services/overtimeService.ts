import { supabase } from "@/integrations/supabase/client"
import { OvertimeRequest } from "@/types"
import { OvertimeStatus } from "@/types/enums"
import { toast } from "sonner"
;

// Cache for overtime requests
let requestsCache: OvertimeRequest[] | null = null;
let lastFetchTime: number | null = null;
const CACHE_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes

// Function to fetch overtime requests from Supabase with caching
export const fetchOvertimeRequests = async () => {
  try {
    // Return cached data if available and not expired
    const now = Date.now();
    if (requestsCache && lastFetchTime && now - lastFetchTime < CACHE_EXPIRY_MS) {
      return requestsCache;
    }
    
    const { data, error } = await supabase
      .from('overtime_requests')
      .select('*')
    
    if (error) {
      toast.error('Failed to load overtime requests', {
        description: error.message || 'Please try again or contact support',
      })
      return []
    }
    
    if (data) {
      
      // Transform and cache the data
      const transformedData = data.map((item: any) => ({
        id: item.id,
        employee_id: item.employeeId,
        employeeId: item.employeeId, // Camel case alias
        employee_name: item.employeeName,
        employeeName: item.employeeName, // Camel case alias
        department: item.department,
        date: item.date,
        hours: item.hours,
        start_time: item.startTime,
        startTime: item.startTime, // Camel case alias
        end_time: item.endTime,
        endTime: item.endTime, // Camel case alias
        justification: item.justification,
        status: item.status,
        submitted_at: item.submittedAt,
        submittedAt: item.submittedAt, // Camel case alias
        updated_at: item.updatedAt,
        updatedAt: item.updatedAt, // Camel case alias
        approver_id: item.approverId,
        approverId: item.approverId, // Camel case alias
        approver_name: item.approverName,
        approverName: item.approverName, // Camel case alias
        approver_comment: item.approverComment,
        approverComment: item.approverComment, // Camel case alias
        vp_approval_required: item.vp_approval_required || false, // Required by type
        vpApprovalRequired: item.vp_approval_required || false // Camel case alias
      }));
      
      requestsCache = transformedData;
      lastFetchTime = now;
      
      return transformedData;
    }
    
    return []
  } catch {
    toast.error('Failed to load overtime requests', {
      description: 'Please try again or contact support',
    })
    return []
  }
}

// Function to invalidate cache
const invalidateCache = () => {
  try {
    requestsCache = null;
    lastFetchTime = null;
  } catch (error) {
    // Error handled silently
  }
}

// Function to fetch active shift times for an employee on a specific date
export const fetchEmployeeActiveShiftTimes = async (employeeId: string, date?: Date): Promise<{ start_time: string | null, end_time: string | null }> => {
  try {
    const { getShiftDetailsForDay } = await import('@/utils/shiftFormUtils');
    const targetDate = date || new Date();
    
    // First check if the employee has an active shift assignment
    const { data: employeeShift, error: shiftError } = await supabase
      .from('employee_shifts')
      .select(`
        shift_id,
        shifts (
          id,
          day_time_deduction
        )
      `)
      .eq('employee_id', employeeId)
      .eq('is_active', true)
      .maybeSingle();
    
    if (shiftError) {
      return { start_time: null, end_time: null };
    }
    
    if (employeeShift && (employeeShift as any).shifts) {
      // Properly access the shift data from the nested object
      const shiftData = Array.isArray((employeeShift as any).shifts) 
        ? (employeeShift as any).shifts[0] 
        : (employeeShift as any).shifts;
        
      if (shiftData?.day_time_deduction) {
        const dayShift = getShiftDetailsForDay(shiftData.day_time_deduction, targetDate);
        if (dayShift) {
          return {
            start_time: dayShift.start_time,
            end_time: dayShift.end_time
          };
        }
      }
    }
    
    return { start_time: null, end_time: null };
  } catch (error) {
    return { start_time: null, end_time: null };
  }
};

// Function to submit a new overtime request
export const submitOvertimeRequest = async (
  userId: string,
  userName: string,
  request: {
    department: string,
    date: string,
    hours: number,
    startTime: string,
    endTime: string,
    justification: string
  }
) => {
  try {
    
    
    // Get shift times if not provided or override with shift times if requested
    let start_time = request.startTime;
    let end_time = request.endTime;
    
    // If no times provided, try to fetch from employee's active shift
    if (!start_time || !end_time) {
      const requestDate = new Date(request.date);
      const shiftTimes = await fetchEmployeeActiveShiftTimes(userId, requestDate);
      start_time = start_time || shiftTimes.start_time || null;
      end_time = end_time || shiftTimes.end_time || null;
    }
    
    const { data, error } = await supabase
      .from('overtime_requests')
      .insert({
        employee_id: userId,
        employee_name: userName,
        department: request.department,
        date: request.date,
        hours: request.hours,
        start_time: start_time,
        end_time: end_time,
        justification: request.justification,
        status: OvertimeStatus.PENDING
      } as any)
      .select();
    
    if (error) {
      toast.error('Failed to submit request', {
        description: error.message || 'Please try again',
      });
      throw error;
    }
    
    // Invalidate cache after successful submission
    invalidateCache();
    
    return data;
  } catch (error) {
    toast.error('Failed to submit request', {
      description: 'Please try again or contact support',
    });
    throw error;
  }
};

// Function to update request status
export const updateRequestStatus = async (
  requestId: string, 
  status: OvertimeStatus, 
  userId: string,
  userName: string,
  comment: string
) => {
  try {
    const { error } = await (supabase as any)
      .from('overtime_requests')
      .update({
        status,
        updated_at: new Date().toISOString(),
        approver_id: userId,
        approver_name: userName,
        approver_comment: comment
      })
      .eq('id', requestId)
    
    if (error) {
      toast.error(`Failed to ${status} request`, {
        description: error.message || 'Please try again',
      })
      throw error
    }
    
    // Invalidate cache after successful update
    invalidateCache();
    
    return true
  } catch (error) {
    toast.error(`Failed to ${status} request`, {
      description: 'Please try again or contact support',
    })
    throw error
  }
}

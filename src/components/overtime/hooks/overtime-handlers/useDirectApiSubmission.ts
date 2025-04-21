import { useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { NotificationService } from '@/services/notificationService'
import { OvertimeRequest } from '@/types'
import { toast } from "sonner";
import { safeErrorLog } from '@/utils/logging';
import { calculateMonthlyOvertimeHours, getCompanyOvertimeThreshold } from '@/utils/overtimeUtils';

export interface DirectSubmissionProps {
  employeeId: string;
  employeeName: string;
  department: string;
  date: string;
  hours: string;
  justification: string;
  startTime: string;
  endTime: string;
}

export async function submitDirectOvertimeHours({
  employeeId,
  employeeName,
  department,
  date,
  hours,
  justification,
  startTime,
  endTime
}: DirectSubmissionProps) {
  // Always log this outside try/catch to ensure it runs
  // console.log("DIRECT SUBMISSION: Attempt with params:", {
  //   employeeId,
  //   employeeName,
  //   department,
  //   date,
  //   hours,
  //   justification,
  //   startTime,
  //   endTime
  // });
  
  // safeLog("Attempting direct overtime submission", { employeeId });
  
  // If employee name is empty, try to get it from Supabase
  if (!employeeName || employeeName === "Unknown Employee") {
    try {
      // console.log("DIRECT SUBMISSION: Employee name missing, fetching from Supabase");
      
      const { data: employeeData, error } = await supabase
        .from('employees')
        .select('first_name, last_name, department, company_id')
        .eq('id', employeeId)
        .single();
        
      if (!error && employeeData) {
        employeeName = `${employeeData.first_name} ${employeeData.last_name}`.trim();
        if (!department && employeeData.department) {
          department = employeeData.department;
        }
        // console.log("DIRECT SUBMISSION: Employee data fetched from Supabase:", employeeData);
      } else {
        // console.error("DIRECT SUBMISSION: Failed to fetch employee data:", error);
      }
    } catch (error) {
      // console.error("DIRECT SUBMISSION: Error fetching employee details:", error);
    }
  }
  
  // Get company information and check monthly overtime hours
  let vpApprovalRequired = false;
  let requestStatus = 'pending';
  
  try {
    // Get employee's company ID
    const { data: employeeData, error: employeeError } = await supabase
      .from('employees')
      .select('company_id')
      .eq('id', employeeId)
      .single();
    
    if (employeeError) {
      // console.error("DIRECT SUBMISSION: Failed to fetch employee company:", employeeError);
    } else if (employeeData?.company_id) {
      // Get company threshold
      const companyThreshold = await getCompanyOvertimeThreshold(employeeData.company_id);
      // console.log(`DIRECT SUBMISSION: Company threshold is ${companyThreshold} hours`);
      
      // Calculate current monthly hours
      const currentMonthlyHours = await calculateMonthlyOvertimeHours(
        employeeId, 
        date, 
        true, 
        parseFloat(hours)
      );
      
      // console.log(`DIRECT SUBMISSION: Total monthly hours would be ${currentMonthlyHours}`);
      
      // Check if VP approval is required
      vpApprovalRequired = currentMonthlyHours > companyThreshold;
      
      if (vpApprovalRequired) {
        // console.log("DIRECT SUBMISSION: VP approval required as hours exceed threshold");
        requestStatus = 'pending_vp_approval';
      } else {
        // console.log("DIRECT SUBMISSION: Plant manager approval is sufficient");
      }
    }
  } catch (thresholdError) {
    // console.error("DIRECT SUBMISSION: Error checking threshold, defaulting to normal approval:", thresholdError);
  }
  
  // First try the RPC function
  try {
    const rpcParams = {
      employee_id_param: employeeId,
      employee_name_param: employeeName || "Unknown",
      department_param: department || "Unknown",
      date_param: date,
      hours_param: parseFloat(hours),
      justification_param: justification,
      start_time_param: startTime,
      end_time_param: endTime,
      status_param: requestStatus,
      vp_approval_required_param: vpApprovalRequired
    };
    
    // console.log("DIRECT SUBMISSION: Calling RPC with params:", JSON.stringify(rpcParams, null, 2));
    
    const { data, error } = await supabase.rpc('add_employee_overtime', rpcParams);
    
    if (!error) {
      // console.log("DIRECT SUBMISSION: RPC call success:", data);
      // safeLog("Direct overtime submission successful via RPC", data);
      
      const message = vpApprovalRequired 
        ? 'Overtime request submitted for VP approval due to exceeding monthly threshold'
        : 'Overtime hours submitted successfully';
      
      toast.success(message);
      return { success: true };
    }
    
    // Log RPC error details
    // console.error("DIRECT SUBMISSION: RPC call failed:", {
    //   message: error.message,
    //   code: error.code,
    //   details: error.details,
    //   hint: error.hint
    // });
    
    // Fallback to direct table insert
    // console.log("DIRECT SUBMISSION: Falling back to direct insert");
    
    const insertData = {
      employee_id: employeeId,
      employee_name: employeeName || "Unknown",
      department: department || "Unknown",
      date: date,
      hours: parseFloat(hours),
      justification: justification,
      start_time: startTime,
      end_time: endTime,
      status: requestStatus,
      vp_approval_required: vpApprovalRequired,
      submitted_at: new Date().toISOString()
    };
    
    // console.log("DIRECT SUBMISSION: Attempting insert with data:", JSON.stringify(insertData, null, 2));
    
    const { data: insertResult, error: insertError } = await supabase
      .from('overtime_requests')
      .insert(insertData)
      .select();
      
    if (insertError) {
      // console.error("DIRECT SUBMISSION: Insert failed:", {
      //   message: insertError.message,
      //   code: insertError.code,
      //   details: insertError.details,
      //   hint: insertError.hint
      // });
      
      throw insertError;
    }
    
    // console.log("DIRECT SUBMISSION: Insert successful:", insertResult);
    // safeLog("Direct overtime submission successful via table insert");
    
    const message = vpApprovalRequired 
      ? 'Overtime request submitted for VP approval due to exceeding monthly threshold'
      : 'Overtime hours submitted successfully';
    
    toast.success(message);
    return { success: true };
    
  } catch (error) {
    // console.error("DIRECT SUBMISSION: All submission attempts failed:", error);
    // safeErrorLog("DirectApiSubmission", error, "Error submitting overtime hours");
    toast.error('Failed to submit overtime hours');
    return { success: false, error };
  }
}

export function useDirectApiSubmission() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submitOvertime = async (request: OvertimeRequest) => {
    setLoading(true)
    setError(null)

    try {
      // Check if request needs VP approval based on monthly overtime
      let vpApprovalRequired = false;
      let requestStatus = 'pending';
      
      try {
        // Get employee's company ID
        const { data: employeeData, error: employeeError } = await supabase
          .from('employees')
          .select('company_id')
          .eq('id', request.employee_id)
          .single();
        
        if (!employeeError && employeeData?.company_id) {
          // Get company threshold
          const companyThreshold = await getCompanyOvertimeThreshold(employeeData.company_id);
          
          // Calculate current monthly hours
          const currentMonthlyHours = await calculateMonthlyOvertimeHours(
            request.employee_id, 
            request.date, 
            true, 
            request.hours
          );
          
          // Check if VP approval is required
          vpApprovalRequired = currentMonthlyHours > companyThreshold;
          
          if (vpApprovalRequired) {
            requestStatus = 'pending_vp_approval';
          }
        }
      } catch (thresholdError) {
        // console.error("Error checking threshold, defaulting to normal approval:", thresholdError);
      }

      // Only proceed with notification if we have a company ID
      try {
        const { data: profile } = await supabase
          .from('profiles')
          .select('company_id')
          .eq('id', request.employee_id)
          .single()

        if (profile?.company_id) {
          try {
            const config = await NotificationService.getNotificationConfig(profile.company_id)
            
            if (config && request.hours > config.threshold_hours) {
              // Send threshold notification
              await NotificationService.sendThresholdNotification({
                companyId: profile.company_id,
                employeeId: request.employee_id,
                employeeName: request.employee_name,
                approverId: request.approver_id || '',
                approverName: request.approver_name || '',
                month: new Date(request.date).toISOString().slice(0, 7),
                totalHours: request.hours,
                threshold: config.threshold_hours
              })
            }
          } catch (notificationError) {
            safeErrorLog("DirectApiSubmission", notificationError, "Error with notification, continuing with submission");
          }
        }
      } catch (profileError) {
        safeErrorLog("DirectApiSubmission", profileError, "Error fetching profile, continuing with submission");
      }

      // Proceed with submission using the overtime_requests table
      const { data, error: submissionError } = await supabase
        .from('overtime_requests')
        .insert({
          employee_id: request.employee_id,
          employee_name: request.employee_name || 'Unknown',
          department: request.department || 'Unknown',
          date: request.date,
          hours: request.hours,
          justification: request.justification,
          start_time: request.startTime || request.start_time,
          end_time: request.endTime || request.end_time,
          status: requestStatus,
          vp_approval_required: vpApprovalRequired,
          submitted_at: new Date().toISOString()
        })
        .select()

      if (submissionError) {
        // console.error("Error inserting overtime request:", submissionError);
        throw submissionError;
      }
      
      // console.log("Successfully submitted overtime request:", data);
      
      const message = vpApprovalRequired 
        ? 'Overtime request submitted for VP approval due to exceeding monthly threshold'
        : 'Overtime hours submitted successfully';
      
      toast.success(message);
      return true;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      safeErrorLog("DirectApiSubmission", err, errorMessage);
      setError(errorMessage);
      return false
    } finally {
      setLoading(false)
    }
  }

  return { submitOvertime, loading, error }
}

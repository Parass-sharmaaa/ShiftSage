import { useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { NotificationService } from '@/services/notificationService'
import { OvertimeRequest } from '@/types'
import { toast } from "sonner";

import { calculateMonthlyOvertimeHours, getCompanyOvertimeThreshold } from '@/utils/overtimeUtils'
// Logger import removed as it's not being used;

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
  // logger.log("DIRECT SUBMISSION: Attempt with params:", {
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
      // logger.log("DIRECT SUBMISSION: Employee name missing, fetching from Supabase");
      
      const { data: employeeData } = await supabase
        .from('employees')
        .select('first_name, last_name, department, company_id')
        .eq('id', employeeId)
        .single();
        
      if (employeeData) {
        employeeName = `${employeeData.first_name} ${employeeData.last_name}`.trim();
        if (!department && employeeData.department) {
          department = employeeData.department;
        }
      } 
    } catch { /* no-op */ }
  }
  
  // Get company information and check monthly overtime hours
  let vpApprovalRequired = false;
  let requestStatus = 'pending';
  
  try {
    // Get employee's company ID
    const { data: employeeData } = await supabase
      .from('employees')
      .select('company_id')
      .eq('id', employeeId)
      .single();
    
    if (employeeData?.company_id) {
      // Get company threshold
      const companyThreshold = await getCompanyOvertimeThreshold(employeeData.company_id);
      // logger.log(`DIRECT SUBMISSION: Company threshold is ${companyThreshold} hours`);
      
      // Calculate current monthly hours
      const currentMonthlyHours = await calculateMonthlyOvertimeHours(
        employeeId, 
        date, 
        true, 
        parseFloat(hours)
      );
      
      // logger.log(`DIRECT SUBMISSION: Total monthly hours would be ${currentMonthlyHours}`);
      
      // Check if VP approval is required
      vpApprovalRequired = currentMonthlyHours > companyThreshold;
      
      if (vpApprovalRequired) {
        // logger.log("DIRECT SUBMISSION: VP approval required as hours exceed threshold");
        requestStatus = 'pending_vp_approval';
      } 
    }
  } catch { /* no-op */ }
  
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
    
    // logger.log("DIRECT SUBMISSION: Calling RPC with params:", JSON.stringify(rpcParams, null, 2));
    
    const { error } = await supabase.rpc('add_employee_overtime', rpcParams);
    
    if (!error) {
      // logger.log("DIRECT SUBMISSION: RPC call success");
      
      const message = vpApprovalRequired 
        ? 'Overtime request submitted for VP approval due to exceeding monthly threshold'
        : 'Overtime hours submitted successfully';
      
      toast.success(message);
      return { success: true };
    }
    
    // Fallback to direct table insert
    // logger.log("DIRECT SUBMISSION: Falling back to direct insert");
    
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
    
    // logger.log("DIRECT SUBMISSION: Attempting insert with data:", JSON.stringify(insertData, null, 2));
    
    const { error: insertError } = await supabase
      .from('overtime_requests')
      .insert(insertData)
      .select();
      
    if (insertError) {
      throw insertError;
    }
    
    // logger.log("DIRECT SUBMISSION: Insert successful");
    
    const message = vpApprovalRequired 
      ? 'Overtime request submitted for VP approval due to exceeding monthly threshold'
      : 'Overtime hours submitted successfully';
    
    toast.success(message);
    return { success: true };
    
  } catch {
    toast.error('Failed to submit overtime hours');
    return { success: false };
  }
}

export function useDirectApiSubmission() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submitOvertime = async (request: OvertimeRequest) => {
    setLoading(true)
    setError(null)

    try {
      let vpApprovalRequired = false;
      let requestStatus = 'pending';
      
      try {
        // Get employee's company ID
        const { data: employeeData } = await supabase
          .from('employees')
          .select('company_id')
          .eq('id', request.employee_id)
          .single();
        
        if (employeeData?.company_id) {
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
      } catch { /* no-op */ }
      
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
          } catch { /* no-op */ }
        }
      } catch { /* no-op */ }
      
      // Proceed with submission using the overtime_requests table
      const { error: submissionError } = await supabase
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
        throw submissionError;
      }
      
      // logger.log("Successfully submitted overtime request");
      
      const message = vpApprovalRequired 
        ? 'Overtime request submitted for VP approval due to exceeding monthly threshold'
        : 'Overtime hours submitted successfully';
      
      toast.success(message);
      return true;
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An error occurred');
      }
      return false
    } finally {
      setLoading(false)
    }
  }

  return { submitOvertime, loading, error }
}

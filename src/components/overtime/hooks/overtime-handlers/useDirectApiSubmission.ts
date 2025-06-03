import { useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { NotificationService } from '@/services/notificationService'
import { OvertimeRequest } from '@/types'
import { toast } from "sonner";

import { calculateMonthlyOvertimeHours, getCompanyOvertimeThreshold } from '@/utils/overtimeUtils'

export interface DirectSubmissionProps {
  employeeId: string;
  employeeName?: string;
  department?: string;
  date: string;
  hours: string;
  justification: string;
  startTime?: string;
  endTime?: string;
  customReasonData?: {
    main_title: string;
    reason_text: string;
  };
  isCustomReason?: boolean;
  user?: {
    id: string;
    name?: string;
    firstName?: string;
    lastName?: string;
    role?: string;
    companyId?: string;
  };
}

export async function submitDirectOvertimeHours({
  employeeId,
  employeeName,
  department,
  date,
  hours,
  justification,
  startTime,
  endTime,
  customReasonData,
  isCustomReason = false,
  user
}: DirectSubmissionProps) {
  if (!user?.id) {
    toast.error('User authentication required');
    return { success: false, error: 'User authentication required' };
  }
  
  try {
    // Calculate VP approval requirement
    const threshold = await getCompanyOvertimeThreshold(user.companyId || '');
      const currentMonthlyHours = await calculateMonthlyOvertimeHours(
        employeeId, 
        date, 
      false // Don't include current request in the calculation yet
    );
    
    const vpApprovalRequired = (currentMonthlyHours + parseFloat(hours)) > threshold;
  
  // First try the RPC function
  try {
      const rpcParams: Record<string, unknown> = {
      employee_id_param: employeeId,
      employee_name_param: employeeName || "Unknown",
      department_param: department || "Unknown",
      date_param: date,
      hours_param: parseFloat(hours),
      start_time_param: startTime,
      end_time_param: endTime,
      created_by_id_param: user?.id || null,
      created_by_name_param: user?.name || `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || null,
      created_by_role_param: user?.role || null,
      status_param: user?.role === 'super_admin' ? 'approved' : 'pending',
      };

      // Handle justification based on whether it's custom or predefined
      if (isCustomReason && customReasonData) {
        // Custom reason - pass null for justification_param and provide custom reason data
        rpcParams.justification_param = null;
        rpcParams.other_reason_main_title_param = customReasonData.main_title;
        rpcParams.other_reason_text_param = customReasonData.reason_text;
      } else {
        // Predefined reason - pass the reason ID as justification_param
        rpcParams.justification_param = justification;
        rpcParams.other_reason_main_title_param = null;
        rpcParams.other_reason_text_param = null;
      }
    
    const { error } = await supabase.rpc('add_employee_overtime', rpcParams);
    
    if (!error) {
      const message = vpApprovalRequired 
        ? 'Overtime request submitted for VP approval due to exceeding monthly threshold'
        : 'Overtime hours submitted successfully';
      
      toast.success(message);
      return { success: true };
    }
    
      console.warn('RPC call failed, attempting direct table insertion:', error);
    } catch (rpcError) {
      console.warn('RPC call error, attempting direct table insertion:', rpcError);
    }

    // Fallback to direct table insertion
    let justificationId = justification; // For predefined reasons
    
    // Handle custom reasons for fallback
    if (isCustomReason && customReasonData?.reason_text?.trim()) {
      try {
        const { data: newReasonData, error: reasonError } = await supabase
          .from('overtime_reasons')
          .insert({
            code: `CUSTOM_${Date.now()}`, // Generate unique code
            main_title: customReasonData.main_title,
            reason: customReasonData.reason_text.trim()
          })
          .select('id')
          .single();
          
        if (reasonError) {
          console.error('Error inserting custom reason:', reasonError);
          toast.error(`Failed to create custom reason: ${reasonError.message}`);
          return { success: false, error: `Failed to create custom reason: ${reasonError.message}` };
        }
        
        if (!newReasonData?.id) {
          toast.error('Failed to get ID of created custom reason');
          return { success: false, error: 'Failed to get ID of created custom reason' };
        }
        
        justificationId = newReasonData.id;
        console.debug('Created custom reason with ID:', justificationId);
      } catch (error) {
        console.error('Error creating custom reason:', error);
        toast.error('Failed to create custom reason');
        return { success: false, error: 'Failed to create custom reason' };
      }
    }

    const overtimeData = {
      employee_id: employeeId,
      employee_name: employeeName || "Unknown",
      department: department || "Unknown",
      date: date,
      hours: parseFloat(hours),
      start_time: startTime,
      end_time: endTime,
      justification: justificationId, // Use the ID here
      status: user?.role === 'super_admin' ? 'approved' : 'pending',
      submitted_at: new Date().toISOString(),
      vp_approval_required: vpApprovalRequired,
      created_by_id: user?.id || null,
      created_by_name: user?.name || `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || null,
      created_by_role: user?.role || null,
    };
    
    const { error } = await supabase
      .from('overtime_requests')
      .insert(overtimeData);
      
    if (error) {
      console.error('Direct table insertion failed:', error);
      toast.error(`Failed to submit overtime request: ${error.message}`);
      return { success: false, error: error.message };
    }
    
    const message = vpApprovalRequired 
      ? 'Overtime request submitted for VP approval due to exceeding monthly threshold'
      : 'Overtime hours submitted successfully';
    
    toast.success(message);
    return { success: true };
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    console.error('Unexpected error in submitDirectOvertimeHours:', error);
    toast.error(`Failed to submit overtime request: ${errorMessage}`);
    return { success: false, error: errorMessage };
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
          submitted_at: new Date().toISOString(),
          created_by_id: request.created_by_id || null,
          created_by_name: request.created_by_name || null,
          created_by_role: request.created_by_role || null
        })
        .select()

      if (submissionError) {
        throw submissionError;
      }
      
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

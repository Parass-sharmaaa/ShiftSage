import { useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { NotificationService } from '@/services/notificationService'
import { OvertimeRequest } from '@/types'
import { OvertimeStatus, UserRole } from '@/types/enums'
import { toast } from "sonner";
import { useAuth } from '@/contexts/auth';

import { calculateMonthlyOvertimeHours, getCompanyOvertimeThreshold } from '@/utils/overtimeUtils'

export interface DirectSubmissionProps {
  employeeId: string;
  employeeName?: string;
  department?: string;
  date: string;
  hours: string;
  justification: string; // Now only accepts predefined reason IDs
  startTime?: string;
  endTime?: string;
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
        status_param: user?.role === UserRole.SUPER_ADMIN ? OvertimeStatus.APPROVED : 
                      (user?.role === UserRole.SUPERINTENDENT ? 
                        (vpApprovalRequired ? OvertimeStatus.PENDING_VP_APPROVAL : OvertimeStatus.PENDING_DH_APPROVAL) : OvertimeStatus.PENDING),
        justification_param: justification, // Always use predefined reason ID
        other_reason_main_title_param: null,
        other_reason_text_param: null,
      };
    
      const { error } = await supabase.rpc('add_employee_overtime_unified', rpcParams);
    
      if (!error) {
        const message = vpApprovalRequired 
          ? 'VP Approval Required - Exceeds threshold'
          : 'Overtime submitted successfully';
        
        toast.success(message);
        return { success: true };
      }
    
      console.warn('RPC call failed, attempting direct table insertion:', error);
    } catch (rpcError) {
      console.warn('RPC call error, attempting direct table insertion:', rpcError);
    }

    // Fallback to direct table insertion
    // Prepare justification ID - now only uses predefined reasons
    if (!justification) {
      toast.error('Please select a justification reason');
      return { success: false, error: 'Justification reason is required' };
    }

    const overtimeData = {
      employee_id: employeeId,
      employee_name: employeeName || "Unknown",
      department: department || "Unknown",
      date: date,
      hours: parseFloat(hours),
      start_time: startTime,
      end_time: endTime,
      justification: justification, // Use the ID here
      status: user?.role === UserRole.SUPER_ADMIN ? OvertimeStatus.APPROVED : 
              (user?.role === UserRole.SUPERINTENDENT ? 
                (vpApprovalRequired ? OvertimeStatus.PENDING_VP_APPROVAL : OvertimeStatus.PENDING_DH_APPROVAL) : OvertimeStatus.PENDING),
      submitted_at: new Date().toISOString(),
      vp_approval_required: vpApprovalRequired,
      created_by_id: user?.id || null,
      created_by_name: user?.name || `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || null,
      created_by_role: user?.role || null,
    };
    
    const { error } = await supabase
      .from('overtime_requests')
      .insert(overtimeData as Record<string, unknown>);
      
    if (error) {
      console.error('Direct table insertion failed:', error);
      toast.error(`Failed to submit overtime request: ${error.message}`);
      return { success: false, error: error.message };
    }
    
    const message = vpApprovalRequired 
      ? 'VP Approval Required - Exceeds threshold'
      : 'Overtime submitted successfully';
    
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
  const { user } = useAuth();
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submitOvertime = async (request: OvertimeRequest) => {
    setLoading(true)
    setError(null)

    try {
      let vpApprovalRequired = false;
      let requestStatus = OvertimeStatus.PENDING; // Default for non-superintendent roles
      
      // Superintendent routing logic
      if (user.role === UserRole.SUPERINTENDENT) {
        requestStatus = OvertimeStatus.PENDING_DH_APPROVAL; // Will be updated if VP approval required
      }
      
      try {
        // Get employee's company ID
        const { data: employeeData } = await supabase
          .from('employees')
          .select('company_id')
          .eq('id', request.employee_id)
          .single();
        
        if (employeeData && (employeeData as Record<string, unknown>).company_id) {
          // Get company threshold
          const companyThreshold = await getCompanyOvertimeThreshold((employeeData as Record<string, unknown>).company_id as string);
          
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
            // Over threshold: Direct to VP approval (skip DH/PM)
            requestStatus = OvertimeStatus.PENDING_VP_APPROVAL;
          } else if (user.role === UserRole.SUPERINTENDENT) {
            // Under threshold: Superintendent → DH → PM workflow
            requestStatus = OvertimeStatus.PENDING_DH_APPROVAL;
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

        if (profile && (profile as Record<string, unknown>).company_id) {
          try {
            const config = await NotificationService.getNotificationConfig((profile as Record<string, unknown>).company_id as string)
            
            if (config && request.hours > config.threshold_hours) {
              // Send threshold notification
              await NotificationService.sendThresholdNotification({
                companyId: (profile as any).company_id,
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
        } as any)
        .select()

      if (submissionError) {
        throw submissionError;
      }
      
      const message = vpApprovalRequired 
        ? 'VP Approval Required - Exceeds threshold'
        : 'Overtime submitted successfully';
      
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

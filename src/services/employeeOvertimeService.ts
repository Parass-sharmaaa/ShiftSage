
import { supabase } from "@/integrations/supabase/client";
import { EmployeeOvertimeHour } from "@/types/supabase";

interface OvertimeHourRecord {
  id?: string;
  employee_id: string;
  date: string;
  hours: number;
  reason?: string;
  status?: string;
  approver_id?: string;
  rejection_reason?: string;
}

export async function fetchEmployeeOvertimeHours(employeeId: string) {
  try {
    const { data, error } = await supabase
      .from('employee_overtime_hours')
      .select('*')
      .eq('employee_id', employeeId)
      .order('date', { ascending: false }) as { data: EmployeeOvertimeHour[] | null, error: any };
      
    if (error) throw error;
    
    return data || [];
  } catch (error) {
    console.error('Error fetching employee overtime hours:', error);
    return [];
  }
}

export async function addOvertimeHours(record: OvertimeHourRecord) {
  try {
    // Get the current user's session to determine if they are a department head
    const { data: sessionData } = await supabase.auth.getSession();
    const userId = sessionData.session?.user.id;
    
    // Default to 'Submitted' status if not provided
    const status = record.status || 'Submitted';
    
    const { data, error } = await supabase
      .from('employee_overtime_hours')
      .insert({
        ...record,
        status: status,
        // Store the current user as approver_id if they are submitting for someone else
        approver_id: record.employee_id !== userId ? userId : undefined
      })
      .select() as { data: EmployeeOvertimeHour[] | null, error: any };
      
    if (error) throw error;
    
    return { success: true, data };
  } catch (error) {
    console.error('Error adding overtime hours:', error);
    return { success: false, error };
  }
}

export async function updateOvertimeHours(id: string, updates: Partial<OvertimeHourRecord>) {
  try {
    const { data, error } = await supabase
      .from('employee_overtime_hours')
      .update(updates)
      .eq('id', id)
      .select() as { data: EmployeeOvertimeHour[] | null, error: any };
      
    if (error) throw error;
    
    return { success: true, data };
  } catch (error) {
    console.error('Error updating overtime hours:', error);
    return { success: false, error };
  }
}

export async function approveOvertimeHours(id: string, approverId?: string) {
  try {
    const { data, error } = await supabase
      .from('employee_overtime_hours')
      .update({
        status: 'Approved',
        updated_at: new Date().toISOString(),
        approver_id: approverId
      })
      .eq('id', id)
      .select() as { data: EmployeeOvertimeHour[] | null, error: any };
      
    if (error) throw error;
    
    return { success: true, data };
  } catch (error) {
    console.error('Error approving overtime hours:', error);
    return { success: false, error };
  }
}

export async function rejectOvertimeHours(id: string, approverId?: string, reason?: string) {
  try {
    const { data, error } = await supabase
      .from('employee_overtime_hours')
      .update({
        status: 'Rejected',
        updated_at: new Date().toISOString(),
        approver_id: approverId,
        rejection_reason: reason
      })
      .eq('id', id)
      .select() as { data: EmployeeOvertimeHour[] | null, error: any };
      
    if (error) throw error;
    
    return { success: true, data };
  } catch (error) {
    console.error('Error rejecting overtime hours:', error);
    return { success: false, error };
  }
}

export async function deleteOvertimeHours(id: string) {
  try {
    const { error } = await supabase
      .from('employee_overtime_hours')
      .delete()
      .eq('id', id);
      
    if (error) throw error;
    
    return { success: true };
  } catch (error) {
    console.error('Error deleting overtime hours:', error);
    return { success: false, error };
  }
}

export async function calculateTotalOvertimeHours(employeeId: string, startDate?: string, endDate?: string) {
  try {
    let query = supabase
      .from('employee_overtime_hours')
      .select('hours')
      .eq('employee_id', employeeId)
      .eq('status', 'Approved') as any; // Only count approved overtime
      
    if (startDate) {
      query = query.gte('date', startDate);
    }
    
    if (endDate) {
      query = query.lte('date', endDate);
    }
    
    const { data, error } = await query;
    
    if (error) throw error;
    
    const totalHours = Array.isArray(data) ? data.reduce((sum, record) => sum + parseFloat(record.hours.toString()), 0) : 0;
    return totalHours;
  } catch (error) {
    console.error('Error calculating total overtime hours:', error);
    return 0;
  }
}

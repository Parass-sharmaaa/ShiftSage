
import { supabase } from "@/integrations/supabase/client";

interface EmployeeShift {
  id?: string;
  employee_id: string;
  shift_id: string;
  start_date: string;
  end_date?: string;
  is_active: boolean;
}

export async function fetchEmployeeShifts(employeeId: string) {
  try {
    const { data, error } = await supabase
      .from('employee_shifts')
      .select(`
        id,
        start_date,
        end_date,
        is_active,
        shift_id,
        shifts (
          id, 
          name,
          start_time,
          end_time
        )
      `)
      .eq('employee_id', employeeId)
      .order('start_date', { ascending: false });
      
    if (error) throw error;
    
    return data || [];
  } catch (error) {
    console.error('Error fetching employee shifts:', error);
    return [];
  }
}

export async function fetchActiveEmployeeShift(employeeId: string) {
  try {
    const { data, error } = await supabase
      .from('employee_shifts')
      .select(`
        id,
        start_date,
        end_date,
        shift_id,
        shifts (
          id,
          name,
          start_time,
          end_time
        )
      `)
      .eq('employee_id', employeeId)
      .eq('is_active', true)
      .maybeSingle();
      
    if (error) throw error;
    
    return data;
  } catch (error) {
    console.error('Error fetching active employee shift:', error);
    return null;
  }
}

export async function assignEmployeeToShift(shift: EmployeeShift) {
  try {
    // If assigning as active shift, deactivate all current active shifts
    if (shift.is_active) {
      await supabase
        .from('employee_shifts')
        .update({ is_active: false })
        .eq('employee_id', shift.employee_id)
        .eq('is_active', true);
    }
    
    // Insert the new shift assignment
    const { data, error } = await supabase
      .from('employee_shifts')
      .insert(shift)
      .select();
      
    if (error) throw error;
    
    return { success: true, data };
  } catch (error) {
    console.error('Error assigning employee to shift:', error);
    return { success: false, error };
  }
}

export async function updateEmployeeShift(id: string, updates: Partial<EmployeeShift>) {
  try {
    // If updating to active, deactivate all other active shifts
    if (updates.is_active) {
      const { data: shiftData } = await supabase
        .from('employee_shifts')
        .select('employee_id')
        .eq('id', id)
        .single();
        
      if (shiftData) {
        await supabase
          .from('employee_shifts')
          .update({ is_active: false })
          .eq('employee_id', shiftData.employee_id)
          .eq('is_active', true)
          .neq('id', id);
      }
    }
    
    // Update the shift
    const { data, error } = await supabase
      .from('employee_shifts')
      .update(updates)
      .eq('id', id)
      .select();
      
    if (error) throw error;
    
    return { success: true, data };
  } catch (error) {
    console.error('Error updating employee shift:', error);
    return { success: false, error };
  }
}

export async function endEmployeeShift(id: string, endDate: string) {
  try {
    const { data, error } = await supabase
      .from('employee_shifts')
      .update({ 
        end_date: endDate,
        is_active: false 
      })
      .eq('id', id)
      .select();
      
    if (error) throw error;
    
    return { success: true, data };
  } catch (error) {
    console.error('Error ending employee shift:', error);
    return { success: false, error };
  }
}

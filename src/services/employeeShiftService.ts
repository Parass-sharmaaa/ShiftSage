import { supabase } from "@/integrations/supabase/client";
import logger from '@/lib/logger';

type EmployeeShift = {
  id?: string;
  employee_id: string;
  shift_id: string | null;
  assigned_from: string;
  assigned_to?: string | null;
  is_active: boolean | null;
  created_by?: string | null;
  created_at?: string | null;
  updated_by?: string | null;
  updated_at?: string | null;
};

export type EmployeeShiftWithShift = {
  id?: string;
  employee_id: string;
  shift_id: string | null;
  assigned_from: string;
  assigned_to?: string | null;
  is_active: boolean | null;
  shifts?: {
    id: string;
    name: string;
    day_time_deduction: import('@/types').DayTimeDeduction[];
  } | null;
};

interface EmployeeShiftRecord {
  id?: string;
  employee_id: string;
  shift_id: string | null;
  assigned_from: string;
  assigned_to?: string | null;
  is_active: boolean | null;
  created_by?: string | null;
  updated_by?: string | null;
}

export async function fetchEmployeeShifts(employeeId: string) {
  try {
    const { data, error } = await supabase
      .from('employee_shifts')
      .select(`
        id,
        assigned_from,
        assigned_to,
        is_active,
        shift_id,
        shifts (
          id, 
          name,
          day_time_deduction
        )
      `)
      .eq('employee_id', employeeId)
      .order('assigned_from', { ascending: false }) as { data: EmployeeShift[] | null, error: unknown };
      
    if (error) throw error;
    
    return data || [];
  } catch (error) {
    logger.error('Error fetching employee shifts:', error);
    return [];
  }
}

export async function fetchActiveEmployeeShift(employeeId: string) {
  const startTime = performance.now();
  
  try {
    logger.debug('[fetchActiveEmployeeShift] Starting database query', { 
      employeeId,
      timestamp: new Date().toISOString()
    });

    const { data, error } = await supabase
      .from('employee_shifts')
      .select(`
        id,
        assigned_from,
        assigned_to,
        shift_id,
        shifts!inner (
          id,
          name,
          day_time_deduction
        )
      `)
      .eq('employee_id', employeeId)
      .eq('is_active', true)
      .limit(1)
      .maybeSingle() as { data: EmployeeShiftWithShift | null, error: unknown };
      
    const endTime = performance.now();
    const queryTimeMs = Math.round(endTime - startTime);
    
    if (error) {
      logger.error('[fetchActiveEmployeeShift] Database query failed', {
        employeeId,
        error: (error instanceof Error ? error.message : String(error)),
        queryTimeMs,
        timestamp: new Date().toISOString()
      });
      throw error;
    }
    
    logger.info('[fetchActiveEmployeeShift] Database query successful', {
      employeeId,
      hasShiftData: !!data?.shifts,
      shiftName: data?.shifts?.name || 'Unknown',
      queryTimeMs,
      timestamp: new Date().toISOString()
    });
    
    return data;
  } catch (error) {
    const endTime = performance.now();
    const queryTimeMs = Math.round(endTime - startTime);
    
    logger.error('[fetchActiveEmployeeShift] Unexpected error in query execution', {
      employeeId,
      error: error instanceof Error ? error.message : 'Unknown error',
      queryTimeMs,
      timestamp: new Date().toISOString()
    });
    
    return null;
  }
}

export async function assignEmployeeToShift(shift: EmployeeShiftRecord) {
  try {
    // If assigning as active shift, deactivate all current active shifts
    if (shift.is_active) {
      await supabase
        .from('employee_shifts')
        .update({ is_active: false } as unknown)
        .eq('employee_id', shift.employee_id)
        .eq('is_active', true);
    }
    
    // Insert the new shift assignment
    const { data, error } = await supabase
      .from('employee_shifts')
      .insert(shift as unknown)
      .select() as { data: EmployeeShift[] | null, error: unknown };
      
    if (error) throw error;
    
    return { success: true, data };
  } catch (error) {
    logger.error('Error assigning employee to shift:', error);
    return { success: false, error };
  }
}

export async function updateEmployeeShift(id: string, updates: Partial<EmployeeShiftRecord>) {
  try {
    // If updating to active, deactivate all other active shifts
    if (updates.is_active) {
      const { data: shiftData } = await supabase
        .from('employee_shifts')
        .select('employee_id')
        .eq('id', id)
        .single() as { data: {employee_id: string} | null, error: unknown };
        
      if (shiftData) {
        await supabase
          .from('employee_shifts')
          .update({ is_active: false } as unknown)
          .eq('employee_id', shiftData.employee_id)
          .eq('is_active', true)
          .neq('id', id);
      }
    }
    
    // Update the shift
    const { data, error } = await supabase
      .from('employee_shifts')
      .update(updates as unknown)
      .eq('id', id)
      .select() as { data: EmployeeShift[] | null, error: unknown };
      
    if (error) throw error;
    
    return { success: true, data };
  } catch (error) {
    logger.error('Error updating employee shift:', error);
    return { success: false, error };
  }
}

export async function endEmployeeShift(id: string, endDate: string) {
  try {
    const { data, error } = await supabase
      .from('employee_shifts')
      .update({ 
        assigned_to: endDate,
        is_active: false 
      } as unknown)
      .eq('id', id)
      .select() as { data: EmployeeShift[] | null, error: unknown };
      
    if (error) throw error;
    
    return { success: true, data };
  } catch (error) {
    logger.error('Error ending employee shift:', error);
    return { success: false, error };
  }
}

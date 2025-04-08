
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface DirectSubmissionProps {
  employeeId: string;
  date: string;
  hours: string;
  justification: string;
  startTime: string;
  endTime: string;
}

export async function submitDirectOvertimeHours({
  employeeId,
  date,
  hours,
  justification,
  startTime,
  endTime
}: DirectSubmissionProps) {
  try {
    // Supabase RPC doesn't return a success property
    const { data, error } = await supabase.rpc('add_employee_overtime', {
      employee_id_param: employeeId,
      date_param: date,
      hours_param: parseFloat(hours),
      reason_param: justification,
      start_time_param: startTime,
      end_time_param: endTime
    });
    
    if (error) {
      console.error('Direct API call failed:', error);
      
      // If RPC function fails, try direct table insert
      const { error: insertError } = await supabase
        .from('employee_overtime_hours')
        .insert({
          employee_id: employeeId,
          date: date,
          hours: parseFloat(hours),
          reason: justification,
          status: 'Submitted'
        });
        
      if (insertError) {
        console.error('Direct insert failed:', insertError);
        throw insertError;
      }
    }
    
    return { success: true };
  } catch (error) {
    console.error('Error in direct overtime hours submission:', error);
    return { success: false, error };
  }
}

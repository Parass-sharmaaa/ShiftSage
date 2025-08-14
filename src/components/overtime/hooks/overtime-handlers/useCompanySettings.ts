import { supabase } from "@/integrations/supabase/client"

export async function getCompanyMaxOvertimeHours(): Promise<number> {
  try {
    const { data: settingsData, error } = await supabase
      .from('companies')
      .select('max_overtime_hours')
      .limit(1);
    
    if (error) throw error;
    
    return settingsData && settingsData[0]?.max_overtime_hours || 104;
  } catch {
    return 104; // Default fallback
  }
}

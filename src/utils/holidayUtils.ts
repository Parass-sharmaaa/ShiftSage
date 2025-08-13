import { supabase } from "@/integrations/supabase/client";
import logger from "@/lib/logger";

export interface Holiday {
  id: string;
  date: string;
  name: string;
  company_id: string;
  created_by?: string;
  is_public: boolean;
  created_at?: string;
  updated_at?: string;
}

/**
 * Check if a given date is a holiday for a specific company
 * @param date - Date to check (YYYY-MM-DD format)
 * @param companyId - Company ID to check holidays for
 * @returns Promise<Holiday | null> - Holiday object if found, null otherwise
 */
export async function checkIfHoliday(date: string, companyId: string): Promise<Holiday | null> {
  try {
    const { data, error } = await supabase
      .from('holidays')
      .select('*')
      .eq('date', date)
      .eq('company_id', companyId)
      .eq('is_public', true)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        // No holiday found for this date
        return null;
      }
      throw error;
    }

    return data;
  } catch (error) {
    logger.error('Error checking holiday:', { error, date, companyId });
    return null;
  }
}

/**
 * Check if a given date is a holiday (boolean version)
 * @param date - Date to check (YYYY-MM-DD format)
 * @param companyId - Company ID to check holidays for
 * @returns Promise<boolean> - True if holiday, false otherwise
 */
export async function isHoliday(date: string, companyId: string): Promise<boolean> {
  const holiday = await checkIfHoliday(date, companyId);
  return holiday !== null;
}

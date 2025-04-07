
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

/**
 * Ensures MetaSage.ai company data exists in the database
 */
export const ensureMetaSageCompany = async () => {
  try {
    // Check if MetaSage.ai company already exists
    const { data: existingCompany, error: checkError } = await supabase
      .from('companies')
      .select('*')
      .eq('name', 'MetaSage.ai')
      .single();
      
    if (checkError && checkError.code !== 'PGRST116') {
      console.error("Error checking for MetaSage.ai company:", checkError);
      return;
    }
    
    // If company doesn't exist, create it
    if (!existingCompany) {
      const { data: company, error: createError } = await supabase
        .from('companies')
        .insert({
          name: 'MetaSage.ai',
          domains: ['metasage.ai', 'metasage.com'],
          contact_person: 'Alex Johnson',
          contact_email: 'alex@metasage.ai',
          contact_role: 'app_owner'
        })
        .select()
        .single();
        
      if (createError) {
        console.error("Error creating MetaSage.ai company:", createError);
        toast.error("Failed to create company data");
        return;
      }
      
      console.log("Created MetaSage.ai company:", company);
      
      // Add some departments
      const departments = [
        { name: 'Engineering', description: 'Software and hardware engineering', company_id: company.id },
        { name: 'Operations', description: 'Day-to-day operations', company_id: company.id },
        { name: 'Marketing', description: 'Brand management and growth', company_id: company.id },
        { name: 'Finance', description: 'Financial management', company_id: company.id },
        { name: 'HR', description: 'Human resources', company_id: company.id }
      ];
      
      const { data: deptData, error: deptError } = await supabase
        .from('departments')
        .insert(departments)
        .select();
        
      if (deptError) {
        console.error("Error creating departments:", deptError);
      } else {
        console.log("Created departments:", deptData);
      }
      
      // Add some shifts
      const shifts = [
        { name: 'Morning Shift', start_time: '06:00', end_time: '14:00' },
        { name: 'Afternoon Shift', start_time: '14:00', end_time: '22:00' },
        { name: 'Night Shift', start_time: '22:00', end_time: '06:00' }
      ];
      
      const { data: shiftData, error: shiftError } = await supabase
        .from('shifts')
        .insert(shifts)
        .select();
        
      if (shiftError) {
        console.error("Error creating shifts:", shiftError);
      } else {
        console.log("Created shifts:", shiftData);
      }
      
      toast.success("Created MetaSage.ai company data");
    }
  } catch (error) {
    console.error("Error in ensureMetaSageCompany:", error);
    toast.error("Failed to setup company data");
  }
};

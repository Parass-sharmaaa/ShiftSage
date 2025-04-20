import { supabase } from "@/integrations/supabase/client";

export async function initializeDefaultData() {
  try {
    // Check if companies exist
    const { data: companies, error: companiesError } = await supabase
      .from('companies')
      .select('id')
      .limit(1);
      
    if (companiesError) {
      return false;
    }
    
    // If no companies, create a default one
    if (companies && companies.length === 0) {
      // Create default company
      const { data: newCompany, error: companyError } = await supabase
        .from('companies')
        .insert({
          name: 'Default Company',
          contact_email: 'admin@example.com',
          contact_role: 'app_owner',
          domains: ['example.com']
        })
        .select();
        
      if (companyError) {
        return false;
      }
      
      // Create default company settings
      if (newCompany && newCompany.length > 0) {
        const companyId = newCompany[0].id;
        
        // Create default settings
        const { error: settingsError } = await supabase
          .from('company_settings')
          .insert({
            company_name: 'Default Company',
            max_overtime_hours: 40,
            week_start_day: 'Monday'
          });
          
        if (settingsError) {
          // intentionally empty
        }
        
        // Create default departments
        const departmentsToCreate = [
          { name: 'Production', company_id: companyId },
          { name: 'Engineering', company_id: companyId },
          { name: 'HR', company_id: companyId },
          { name: 'Management', company_id: companyId }
        ];
        
        const { error: departmentsError } = await supabase
          .from('departments')
          .insert(departmentsToCreate);
          
        if (departmentsError) {
          // intentionally empty
        }
        
        // Create default shifts
        const shiftsToCreate = [
          { name: 'Morning', start_time: '06:00', end_time: '14:00' },
          { name: 'Afternoon', start_time: '14:00', end_time: '22:00' },
          { name: 'Night', start_time: '22:00', end_time: '06:00' }
        ];
        
        const { error: shiftsError } = await supabase
          .from('shifts')
          .insert(shiftsToCreate);
          
        if (shiftsError) {
          // intentionally empty
        }
      }
      
      return true;
    } else {
      return true;
    }
  } catch (error) {
    return false;
  }
}

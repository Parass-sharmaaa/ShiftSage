
import { supabase } from "@/integrations/supabase/client";

export async function initializeDefaultData() {
  try {
    console.log("Checking if default data needs to be initialized...");
    
    // Check if companies exist
    const { data: companies, error: companiesError } = await supabase
      .from('companies')
      .select('id')
      .limit(1);
      
    if (companiesError) {
      console.error("Error checking companies:", companiesError);
      return false;
    }
    
    // If no companies, create a default one
    if (companies && companies.length === 0) {
      console.log("No companies found. Creating default company...");
      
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
        console.error("Error creating default company:", companyError);
        return false;
      }
      
      console.log("Default company created successfully:", newCompany);
      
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
          console.error("Error creating default company settings:", settingsError);
        } else {
          console.log("Default company settings created successfully");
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
          console.error("Error creating default departments:", departmentsError);
        } else {
          console.log("Default departments created successfully");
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
          console.error("Error creating default shifts:", shiftsError);
        } else {
          console.log("Default shifts created successfully");
        }
      }
      
      return true;
    } else {
      console.log("Default data already exists. Skipping initialization.");
      return true;
    }
  } catch (error) {
    console.error("Error initializing default data:", error);
    return false;
  }
}

import { supabase } from "@/integrations/supabase/client";

export const createVipinProfile = async () => {
  try {
    // First, check if the user already exists in auth.users
    // Using listUsers and filtering by email instead of getUserByEmail
    const { data: usersData, error: usersError } = await supabase.auth.admin.listUsers();
    
    if (usersError) {
      return { success: false, message: 'Error listing users: ' + usersError.message };
    }
    
    // Type assertion to help TypeScript understand the structure
    const users = usersData?.users || [];
    const authUser = users.find(user => user.email === 'vipin@metasage.ai');
    
    if (!authUser) {
      return { success: false, message: 'User does not exist. They need to sign up first.' };
    }
    
    const userId = authUser.id;
    
    // First, check or create the MetaSage.ai company
    let companyId: string | null = null;
    
    // Check if MetaSage company exists
    const { data: companyData, error: companyError } = await supabase
      .from('companies')
      .select('id')
      .eq('name', 'MetaSage.ai')
      .single();
      
    if (companyError && !companyData) {
      // Create the MetaSage company
      const { data: newCompany, error: createError } = await supabase
        .from('companies')
        .insert({
          name: 'MetaSage.ai',
          contact_email: 'vipin@metasage.ai',
          contact_person: 'Vipin',
          contact_role: 'super_admin',
          domains: ['metasage.ai']
        })
        .select('id')
        .single();
        
      if (createError) {
        return { success: false, message: 'Error creating company: ' + createError.message };
      }
      
      companyId = newCompany.id;
    } else {
      companyId = companyData?.id || null;
    }
    
    // Check if profile already exists
    const { data: existingProfile, error: profileError } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', userId)
      .single();
      
    if (!profileError && existingProfile) {
      // Update the existing profile to include company_id
      const { error: updateError } = await supabase
        .from('profiles')
        .update({
          company_id: companyId,
          role: 'super_admin'
        })
        .eq('id', userId);
        
      if (updateError) {
        return { success: false, message: 'Error updating profile: ' + updateError.message };
      }
      
      return { success: true, message: 'Profile updated with company association for vipin@metasage.ai' };
    }
    
    // Create the profile
    const { error } = await supabase
      .from('profiles')
      .upsert({
        id: userId,
        email: 'vipin@metasage.ai',
        name: 'Vipin',
        first_name: 'Vipin',
        last_name: '',
        role: 'super_admin',
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        department: 'Engineering',
        position: 'Manager',
        worker_type: 'full_time',
        company_id: companyId
      });
      
    if (error) {
      return { success: false, message: 'Error creating profile: ' + error.message };
    }
    
    return { success: true, message: 'Profile created successfully for vipin@metasage.ai with company association' };
  } catch (error) {
    return { success: false, message: 'Exception creating profile: ' + String(error) };
  }
};

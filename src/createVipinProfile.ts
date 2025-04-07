
import { supabase } from "@/integrations/supabase/client";

export const createVipinProfile = async () => {
  try {
    // First, check if the user already exists in auth.users
    // Using listUsers and filtering by email instead of getUserByEmail
    const { data: usersData, error: usersError } = await supabase.auth.admin.listUsers();
    
    if (usersError) {
      console.error('Error listing users:', usersError);
      return { success: false, message: 'Error listing users: ' + usersError.message };
    }
    
    const authUser = usersData?.users.find(user => user.email === 'vipin@metasage.ai');
    
    if (!authUser) {
      console.log('User does not exist in auth.users. They need to sign up first.');
      return { success: false, message: 'User does not exist. They need to sign up first.' };
    }
    
    const userId = authUser.id;
    
    // Check if profile already exists
    const { data: existingProfile, error: profileError } = await supabase
      .from('profiles')
      .select('id')
      .eq('id', userId)
      .single();
      
    if (!profileError && existingProfile) {
      console.log('Profile already exists for this user.');
      return { success: false, message: 'Profile already exists for this user.' };
    }
    
    // Create the profile
    const { data, error } = await supabase
      .from('profiles')
      .upsert({
        id: userId,
        email: 'vipin@metasage.ai',
        name: 'Vipin',
        first_name: 'Vipin',
        last_name: '',
        role: 'manager', // Set appropriate role
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        department: 'Engineering',
        position: 'Manager',
        worker_type: 'full_time'
      });
      
    if (error) {
      console.error('Error creating profile:', error);
      return { success: false, message: 'Error creating profile: ' + error.message };
    }
    
    console.log('Profile created successfully for vipin@metasage.ai');
    return { success: true, message: 'Profile created successfully for vipin@metasage.ai' };
  } catch (error) {
    console.error('Exception creating profile:', error);
    return { success: false, message: 'Exception creating profile: ' + String(error) };
  }
};

// Execute the function directly for creating the profile
createVipinProfile().then(result => {
  console.log(result);
});

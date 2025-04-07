
import { supabase } from "@/integrations/supabase/client";
import { UserProfile } from "@/types";
import { User as SupabaseUser } from "@supabase/supabase-js";
import { toast } from "sonner";

export const useProfileFetching = (logout: () => Promise<void>) => {
  const fetchUserProfile = async (supabaseUser: SupabaseUser) => {
    try {
      console.log('Fetching user profile for:', supabaseUser.id);
      
      // First try to fetch the profile directly from the profiles table
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', supabaseUser.id)
        .single();
      
      if (profileError) {
        console.error('Error fetching user profile directly:', profileError);
        
        // Fallback to using the RPC method if direct query fails
        const { data: rpcData, error: rpcError } = await supabase.rpc('get_profile_by_id', {
          user_id: supabaseUser.id
        });
          
        if (rpcError || !rpcData || rpcData.length === 0) {
          console.error('Error fetching user profile with fallback:', rpcError);
          
          // Final attempt: Create a basic profile for the user if none exists
          try {
            const userMetadata = supabaseUser.user_metadata || {};
            const email = supabaseUser.email || '';
            const name = userMetadata.name || email.split('@')[0];
            
            const { error: insertError } = await supabase
              .from('profiles')
              .upsert({
                id: supabaseUser.id,
                email: email,
                name: name,
                first_name: userMetadata.first_name || name.split(' ')[0],
                last_name: userMetadata.last_name || '',
                role: userMetadata.role || 'employee',
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
              });
            
            if (insertError) {
              console.error('Failed to create profile as fallback:', insertError);
              toast.error('Error loading user profile. Please contact support.');
              await logout();
              return null;
            }
            
            // Try to fetch the newly created profile
            const { data: newProfile, error: newProfileError } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', supabaseUser.id)
              .single();
              
            if (newProfileError || !newProfile) {
              console.error('Failed to fetch newly created profile:', newProfileError);
              toast.error('Error setting up user profile. Please contact support.');
              await logout();
              return null;
            }
            
            // Convert to UserProfile
            const userProfile: UserProfile = {
              id: newProfile.id,
              email: newProfile.email,
              name: newProfile.name || email.split('@')[0],
              firstName: newProfile.first_name || '',
              lastName: newProfile.last_name || '',
              role: newProfile.role || 'employee',
              department: newProfile.department || '',
              position: newProfile.position || '',
              shift: newProfile.shift || '',
              avatar: newProfile.avatar || '',
              isActive: newProfile.is_active !== false,
              createdAt: newProfile.created_at || new Date().toISOString(),
              updatedAt: newProfile.updated_at || new Date().toISOString(),
              workerType: newProfile.worker_type || 'full_time',
            };
            
            return userProfile;
          } catch (createError) {
            console.error('Exception when creating user profile:', createError);
            toast.error('Failed to set up user profile. Please contact support.');
            await logout();
            return null;
          }
        }
        
        if (rpcData && rpcData.length > 0) {
          const fetchedProfile = rpcData[0];
          
          // Create UserProfile from RPC data
          const userProfile: UserProfile = {
            id: fetchedProfile.id,
            email: fetchedProfile.email,
            name: fetchedProfile.email.split('@')[0],
            firstName: '',
            lastName: '',
            role: fetchedProfile.role || 'employee',
            department: '',
            position: '',
            shift: '',
            avatar: '',
            isActive: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            workerType: 'full_time',
          };
          
          return userProfile;
        }
      }
      
      if (profileData) {
        console.log('User profile found:', profileData);
        
        // Create UserProfile from direct query data
        const userProfile: UserProfile = {
          id: profileData.id,
          email: profileData.email,
          name: profileData.name || profileData.email.split('@')[0],
          firstName: profileData.first_name || '',
          lastName: profileData.last_name || '',
          role: profileData.role || 'employee',
          department: profileData.department || '',
          position: profileData.position || '',
          shift: profileData.shift || '',
          avatar: profileData.avatar || '',
          isActive: profileData.is_active !== false,
          createdAt: profileData.created_at || new Date().toISOString(),
          updatedAt: profileData.updated_at || new Date().toISOString(),
          workerType: profileData.worker_type || 'full_time',
        };
        
        return userProfile;
      }
      
      console.error('No user profile found and all fallbacks failed');
      toast.error('User profile not found. Please contact support.');
      await logout();
      return null;
      
    } catch (err) {
      console.error('Exception when fetching profile:', err);
      toast.error('An unexpected error occurred. Please try again.');
      await logout();
      return null;
    }
  };
  
  const fetchNotifications = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
        
      if (error) {
        console.error('Error fetching notifications:', error);
        return [];
      }
      
      return data || [];
    } catch (error) {
      console.error('Error fetching notifications:', error);
      return [];
    }
  };

  return { fetchUserProfile, fetchNotifications };
};


import { supabase } from "@/integrations/supabase/client";
import { UserProfile } from "@/types";
import { User as SupabaseUser } from "@supabase/supabase-js";
import { toast } from "sonner";

export const useProfileFetching = (logout: () => Promise<void>) => {
  const fetchUserProfile = async (supabaseUser: SupabaseUser) => {
    try {
      console.log('Fetching user profile for:', supabaseUser.id);
      
      // Use a database function to avoid RLS recursion issues
      const { data, error } = await supabase.rpc('get_profile_by_id', {
        user_id: supabaseUser.id
      });
        
      if (error) {
        console.error('Error fetching user profile:', error);
        toast.error('Error loading user profile. Please contact support.');
        await logout();
        return null;
      }
      
      if (data && data.length > 0) {
        console.log('User profile found:', data[0]);
        const profileData = data[0];
        
        // Fetch the complete profile to get all fields
        const { data: fullProfile, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', supabaseUser.id)
          .maybeSingle();
          
        if (profileError) {
          console.error('Error fetching full profile:', profileError);
        }
        
        const userProfile: UserProfile = {
          id: profileData.id,
          email: profileData.email,
          name: fullProfile?.name || profileData.email,
          firstName: fullProfile?.first_name || '',
          lastName: fullProfile?.last_name || '',
          role: profileData.role,
          department: fullProfile?.department || '',
          position: fullProfile?.position || '',
          shift: fullProfile?.shift || '',
          avatar: fullProfile?.avatar || '',
          isActive: fullProfile?.is_active !== false,
          createdAt: fullProfile?.created_at || new Date().toISOString(),
          updatedAt: fullProfile?.updated_at || new Date().toISOString(),
          workerType: fullProfile?.worker_type || 'full_time',
        };
        
        return userProfile;
      } else {
        console.error('No user profile found for authenticated user:', supabaseUser.id);
        toast.error('User profile not found. Please contact support.');
        await logout();
        return null;
      }
      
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

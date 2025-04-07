
import { supabase } from "@/integrations/supabase/client";
import { UserProfile } from "@/types";
import { User as SupabaseUser } from "@supabase/supabase-js";
import { toast } from "sonner";

export const useProfileFetching = (logout: () => Promise<void>) => {
  const fetchUserProfile = async (supabaseUser: SupabaseUser) => {
    try {
      console.log('Fetching user profile for:', supabaseUser.id);
      
      // Use a direct query with RPC instead of trying to query the profiles table directly
      // This avoids the infinite recursion in RLS policies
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
        
        // Create the user profile with the minimal data we have
        // Without trying to fetch additional profile data that might trigger RLS recursion
        const userProfile: UserProfile = {
          id: profileData.id,
          email: profileData.email,
          name: profileData.email.split('@')[0], // Use email as name if no name is available
          firstName: '',
          lastName: '',
          role: profileData.role,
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

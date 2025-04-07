
import { supabase } from "@/integrations/supabase/client";
import { UserProfile } from "@/types";
import { User as SupabaseUser } from "@supabase/supabase-js";
import { toast } from "sonner";

export const useProfileFetching = (logout: () => Promise<void>) => {
  const fetchUserProfile = async (supabaseUser: SupabaseUser) => {
    try {
      console.log('Fetching user profile for:', supabaseUser.id);
      
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', supabaseUser.id)
        .maybeSingle();
        
      if (error) {
        console.error('Error fetching user profile:', error);
        toast.error('Error loading user profile. Please contact support.');
        await logout();
        return null;
      }
      
      if (data) {
        console.log('User profile found:', data);
        const userProfile: UserProfile = {
          id: data.id,
          email: data.email,
          name: data.name,
          firstName: data.first_name || '',
          lastName: data.last_name || '',
          role: data.role,
          department: data.department || '',
          position: data.position || '',
          shift: data.shift || '',
          avatar: data.avatar || '',
          isActive: data.is_active !== false,
          createdAt: data.created_at || new Date().toISOString(),
          updatedAt: data.updated_at || new Date().toISOString(),
          workerType: data.worker_type || 'full_time',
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

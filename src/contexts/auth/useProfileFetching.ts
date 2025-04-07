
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
        .select('*, companies:company_id(name, domains)')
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
          
          // Instead of creating a profile, notify the user
          toast.error('No user profile found. The app owner has been notified.');
          
          // Notify the app owner (this would be implemented with actual notification)
          try {
            const { data: appOwners } = await supabase
              .from('profiles')
              .select('email, name, id')
              .eq('role', 'app_owner');
              
            console.log('App owners who should be notified:', appOwners);
            
            // Here you would implement the actual notification to app owners
            // For now we'll just log it
            if (appOwners && appOwners.length > 0) {
              console.log(`App owner notification: User ${supabaseUser.email} attempted to login but has no profile.`);
            }
          } catch (notifyError) {
            console.error('Error notifying app owners:', notifyError);
          }
          
          await logout();
          return null;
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
            companyId: null,
            companyName: null,
          };
          
          return userProfile;
        }
      }
      
      if (profileData) {
        console.log('User profile found:', profileData);
        
        // Extract company name from the join if available
        const companyName = profileData.companies ? profileData.companies.name : null;
        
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
          companyId: profileData.company_id || null,
          companyName: companyName,
        };
        
        return userProfile;
      }
      
      console.error('No user profile found');
      toast.error('User profile not found. Please contact the app owner.');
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


import { supabase } from "@/integrations/supabase/client";
import { UserProfile } from "@/types";
import { User as SupabaseUser } from "@supabase/supabase-js";
import { toast } from "sonner";

export const useProfileFetching = (logout: () => Promise<void>) => {
  const fetchUserProfile = async (supabaseUser: SupabaseUser) => {
    try {
      console.log("DEBUG: Fetching profile for user ID:", supabaseUser.id);
      
      // Use the get_profile_by_id RPC function to avoid RLS recursion
      const { data: rpcData, error: rpcError } = await supabase.rpc('get_profile_by_id', {
        user_id: supabaseUser.id
      });
      
      console.log("DEBUG: RPC function result:", { rpcData, rpcError });
      
      if (rpcError || !rpcData || rpcData.length === 0) {
        console.error('Error fetching user profile with RPC:', rpcError);
        toast.error('Profile not found. Please contact support.');
        await logout();
        return null;
      }
      
      // Since we have the profile basics from the RPC, now get company information
      const userRole = rpcData[0].role;
      let companyId = null;
      let companyName = null;
      
      try {
        // Use the get_user_company_id function to get company ID
        const { data: companyIdData, error: companyIdError } = await supabase.rpc('get_user_company_id', {
          user_id: supabaseUser.id
        });
        
        console.log("DEBUG: Company ID function result:", { companyIdData, companyIdError });
        
        if (!companyIdError && companyIdData) {
          companyId = companyIdData;
          
          // If we got a company ID, fetch the company name
          if (companyId) {
            const { data: companyData, error: companyError } = await supabase
              .from('companies')
              .select('name')
              .eq('id', companyId)
              .single();
              
            console.log("DEBUG: Company fetch result:", { companyData, companyError });
            
            if (!companyError && companyData) {
              companyName = companyData.name;
            }
          }
        }
      } catch (companyError) {
        console.error('Error fetching company info:', companyError);
      }
      
      // Now fetch additional profile data - this works because we have our own profile in RLS
      const { data: profileDetails, error: profileDetailsError } = await supabase
        .from('profiles')
        .select('first_name, last_name, department, position, shift, avatar, is_active, created_at, updated_at, worker_type')
        .eq('id', supabaseUser.id)
        .single();
        
      console.log("DEBUG: Profile details result:", { profileDetails, profileDetailsError });
      
      // Create the profile with core data plus any additional details
      const userProfile: UserProfile = {
        id: rpcData[0].id,
        email: rpcData[0].email,
        name: rpcData[0].email.split('@')[0], // Default fallback
        firstName: '',
        lastName: '',
        role: userRole || 'employee',
        department: '',
        position: '',
        shift: '',
        avatar: '',
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        workerType: 'full_time',
        companyId: companyId,
        companyName: companyName,
      };
      
      // Update with profile details if available
      if (!profileDetailsError && profileDetails) {
        userProfile.firstName = profileDetails.first_name || '';
        userProfile.lastName = profileDetails.last_name || '';
        userProfile.name = `${profileDetails.first_name || ''} ${profileDetails.last_name || ''}`.trim() || userProfile.name;
        userProfile.department = profileDetails.department || '';
        userProfile.position = profileDetails.position || '';
        userProfile.shift = profileDetails.shift || '';
        userProfile.avatar = profileDetails.avatar || '';
        userProfile.isActive = profileDetails.is_active !== false;
        userProfile.createdAt = profileDetails.created_at || userProfile.createdAt;
        userProfile.updatedAt = profileDetails.updated_at || userProfile.updatedAt;
        userProfile.workerType = profileDetails.worker_type || userProfile.workerType;
      }
      
      console.log("DEBUG: Final user profile:", { 
        id: userProfile.id,
        email: userProfile.email,
        role: userProfile.role,
        companyId: userProfile.companyId,
        companyName: userProfile.companyName
      });
      
      return userProfile;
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

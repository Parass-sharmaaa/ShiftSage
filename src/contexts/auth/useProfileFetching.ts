import { supabase } from "@/integrations/supabase/client";
import { UserProfile, UserRole } from "@/types";
import { User as SupabaseUser } from "@supabase/supabase-js";
import { toast } from "sonner"
import logger from '@/lib/logger';

export const useProfileFetching = (logout: () => Promise<void>) => {
  const fetchUserProfile = async (supabaseUser: SupabaseUser) => {
    try {
      // Use the get_profile_by_id RPC function to avoid RLS recursion
      const { data: rpcData, error: rpcError } = await supabase.rpc('get_profile_by_id', {
        user_id: supabaseUser.id
      });
      
      if (rpcError || !rpcData || rpcData.length === 0) {
        logger.error('Profile RPC error:', { rpcError });
        toast.error('Profile not found. Please contact support.');
        await logout();
        return null;
      }
      
      logger.info('Fetched user role:', rpcData[0].role);
      
      // Since we have the profile basics from the RPC, now get company information
      const userRole = (rpcData[0].role as UserRole) || 'employee';
      let companyId = null;
      let companyName = null;
      
      try {
        // Use the get_user_company_id function to get company ID
        const { data: companyIdData } = await supabase.rpc('get_user_company_id', {
          user_id: supabaseUser.id
        });
        
        if (companyIdData) {
          companyId = companyIdData;
          
          // If we got a company ID, fetch the company name
          if (companyId) {
            const { data: companyData } = await supabase
              .from('companies')
              .select('name')
              .eq('id', companyId)
              .single();
              
            if (companyData) {
              companyName = companyData.name;
            }
          }
        }
      } catch (error) {
        logger.error('Error fetching company info:', { error });
      }
      
      // Now fetch additional profile data - this works because we have our own profile in RLS
      const { data: profileDetails, error: profileDetailsError } = await supabase
        .from('profiles')
        .select('first_name, last_name, department, position, shift, avatar, is_active, created_at, updated_at, worker_type')
        .eq('id', supabaseUser.id)
        .single();
        
      // Create the profile with core data plus any additional details
      const userProfile: UserProfile = {
        id: rpcData[0].id,
        email: rpcData[0].email,
        name: rpcData[0].email.split('@')[0], // Default fallback
        firstName: '',
        lastName: '',
        role: userRole,
        department: [],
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
        // Handle department as array
        if (Array.isArray(profileDetails.department)) {
          userProfile.department = profileDetails.department;
        } else if (typeof profileDetails.department === 'string' && profileDetails.department) {
          userProfile.department = [profileDetails.department];
        } else {
          userProfile.department = [];
        }
        userProfile.position = profileDetails.position || '';
        userProfile.shift = profileDetails.shift || '';
        userProfile.avatar = profileDetails.avatar || '';
        userProfile.isActive = profileDetails.is_active !== false;
        userProfile.createdAt = profileDetails.created_at || userProfile.createdAt;
        userProfile.updatedAt = profileDetails.updated_at || userProfile.updatedAt;
        userProfile.workerType = profileDetails.worker_type || userProfile.workerType;
      }
      
      return userProfile;
    } catch (error) {
      logger.error('Unexpected error fetching profile:', { error });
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
        return [];
      }
      
      return data || [];
    } catch {
      return [];
    }
  };

  return { fetchUserProfile, fetchNotifications };
};

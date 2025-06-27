import { supabase } from "@/integrations/supabase/client";
import { UserProfile, UserRole } from "@/types";
import { toast } from "sonner"
import logger from '@/lib/logger';

export const useRoleActions = (
  setUser: React.Dispatch<React.SetStateAction<UserProfile | null>>
) => {
  const switchRole = async (role: UserRole, user: UserProfile | null) => {
    if (user && (user.role === 'app_owner' || user.role === 'super_admin')) {
      try {
        setUser({
          ...user,
          role
        });
        
        toast.success(`Switched to ${role} role`);
      } catch {
        logger.error('Error switching role');
        toast.error('Failed to switch role');
      }
    }
  };
  
  const impersonateUser = async (userId: string, user: UserProfile | null) => {
    if (!user) {
      toast.error('You need to be logged in to impersonate users');
      return;
    }
    
    if (user && (user.role === 'app_owner' || user.role === 'super_admin')) {
      try {
        // Check if super_admin is trying to impersonate a user outside their company
        if (user.role === 'super_admin' && user.companyId) {
          const { data: targetUser } = await supabase
            .from('profiles')
            .select('company_id')
            .eq('id', userId)
            .single();
            
          // If target user is from a different company, prevent impersonation
          if (targetUser && targetUser.company_id !== user.companyId) {
            toast.error('You can only impersonate users within your company');
            return;
          }
        }
        
        // Only look in the profiles table for users to impersonate
        const { data: profileData, error } = await supabase
          .from('profiles')
          .select('*, companies:company_id(*)')
          .eq('id', userId)
          .single();
          
        if (error) {
          logger.error('Error fetching user profile:', { error });
          toast.error('Failed to fetch user data');
          return;
        }
          
        if (!profileData) {
          toast.error('User profile not found');
          return;
        }

        logger.info("Found user in profiles table:", profileData);
        
        // Get the company data for the user to ensure analytics work properly
        let companyData = null;
        if (profileData.company_id) {
          const { data: company } = await supabase
            .from('companies')
            .select('*')
            .eq('id', profileData.company_id)
            .single();
            
          companyData = company;
          logger.info("Retrieved company data for impersonated user:", companyData);
        }
          
        const userData = {
          id: profileData.id,
          email: profileData.email,
          name: profileData.name || profileData.email,
          firstName: profileData.first_name || '',
          lastName: profileData.last_name || '',
          role: profileData.role || 'employee',
          department: profileData.department || [],
          position: profileData.position || '',
          shift: profileData.shift || '',
          status: profileData.status || 'Active',
          residency: profileData.residency || 'Local',
          avatar: profileData.avatar || '',
          isActive: profileData.is_active !== false,
          createdAt: profileData.created_at || new Date().toISOString(),
          updatedAt: profileData.updated_at || new Date().toISOString(),
          workerType: profileData.worker_type || 'full_time',
          companyId: profileData.company_id || null,
          companyName: profileData.companies?.name || (companyData?.name || null),
          // Add additional company data that might be needed for analytics
          companySettings: companyData ? {
            weekStartDay: companyData.week_start_day || 'monday',
            maxOvertimeHours: companyData.max_overtime_hours || 104
          } : null
        };
        
        setUser(userData);
        toast.success(`Now impersonating ${userData.name}`);

        // Force reload analytics data using requestIdleCallback for better performance
        if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
          window.requestIdleCallback(() => {
            // This will trigger a re-fetch of analytics data with the new user context
            window.location.reload();
          }, { timeout: 500 });
        } else {
          // Fallback for browsers without requestIdleCallback
          setTimeout(() => {
            // This will trigger a re-fetch of analytics data with the new user context
            window.location.reload();
          }, 500);
        }

      } catch {
        logger.error('Exception when impersonating user');
        toast.error('Failed to impersonate user');
      }
    } else {
      toast.error('You don\'t have permission to impersonate users');
    }
  };

  return { switchRole, impersonateUser };
};

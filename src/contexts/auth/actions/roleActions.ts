
import { supabase } from "@/integrations/supabase/client";
import { UserProfile, UserRole } from "@/types";
import { toast } from "sonner";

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
      } catch (error) {
        console.error('Error switching role:', error);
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
        
        // Use the RPC function to get user data safely
        const { data, error } = await supabase.rpc('get_profile_by_id', {
          user_id: userId
        });
          
        if (error) {
          console.error('Error fetching user to impersonate:', error);
          toast.error('Failed to impersonate user');
          return;
        }
        
        if (data && data.length > 0) {
          // Get additional profile data
          const { data: profileData } = await supabase
            .from('profiles')
            .select('*, companies:company_id(name)')
            .eq('id', userId)
            .maybeSingle();
            
          const impersonatedUser: UserProfile = {
            id: data[0].id,
            email: data[0].email,
            name: profileData?.name || data[0].email,
            firstName: profileData?.first_name || '',
            lastName: profileData?.last_name || '',
            role: data[0].role,
            department: profileData?.department || '',
            position: profileData?.position || '',
            shift: profileData?.shift || '',
            avatar: profileData?.avatar || '',
            isActive: profileData?.is_active !== false,
            createdAt: profileData?.created_at || new Date().toISOString(),
            updatedAt: profileData?.updated_at || new Date().toISOString(),
            workerType: profileData?.worker_type || 'full_time',
            companyId: profileData?.company_id || null,
            companyName: profileData?.companies?.name || null,
          };
          
          setUser(impersonatedUser);
          toast.success(`Now impersonating ${impersonatedUser.name}`);
        } else {
          toast.error('User not found');
        }
      } catch (error) {
        console.error('Exception when impersonating user:', error);
        toast.error('Failed to impersonate user');
      }
    } else {
      toast.error('You don\'t have permission to impersonate users');
    }
  };

  return { switchRole, impersonateUser };
};

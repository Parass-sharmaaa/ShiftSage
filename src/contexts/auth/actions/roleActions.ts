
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
        console.error('Error switching role');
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
        
        let userData;
        
        // Try to get user from profiles table first
        const { data: profileData } = await supabase
          .from('profiles')
          .select('*, companies:company_id(*)')
          .eq('id', userId)
          .maybeSingle();
          
        if (profileData) {
          // User found in profiles
          console.log("Found user in profiles table");
          userData = {
            id: profileData.id,
            email: profileData.email,
            name: profileData.name || profileData.email,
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
            companyName: profileData.companies?.name || null,
          };
        } else {
          // Try to get user from employees table
          const { data: employeeData } = await supabase
            .from('employees')
            .select('*')
            .eq('id', userId)
            .maybeSingle();
            
          if (employeeData) {
            // User found in employees
            console.log("Found user in employees table");
            userData = {
              id: employeeData.id,
              email: employeeData.email,
              name: `${employeeData.first_name} ${employeeData.last_name}`,
              firstName: employeeData.first_name || '',
              lastName: employeeData.last_name || '',
              role: employeeData.role || 'employee',
              department: employeeData.department || '',
              position: employeeData.position || '',
              shift: employeeData.shift || '',
              avatar: '',
              isActive: employeeData.status === 'Active',
              createdAt: employeeData.created_at || new Date().toISOString(),
              updatedAt: employeeData.updated_at || new Date().toISOString(),
              workerType: employeeData.worker_type || 'full_time',
              companyId: null,
              companyName: null,
            };
          }
        }
        
        if (userData) {
          setUser(userData);
          toast.success(`Now impersonating ${userData.name}`);
        } else {
          toast.error('User not found in any table');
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

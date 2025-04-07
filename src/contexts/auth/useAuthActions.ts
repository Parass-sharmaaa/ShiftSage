
import { supabase } from "@/integrations/supabase/client";
import { UserProfile, UserRole } from "@/types";
import { toast } from "sonner";
import { useProfileFetching } from "./useProfileFetching";
import { User as SupabaseUser } from "@supabase/supabase-js";

export const useAuthActions = (
  setUser: React.Dispatch<React.SetStateAction<UserProfile | null>>,
  setIsAuthenticated: React.Dispatch<React.SetStateAction<boolean>>,
  setNotifications: React.Dispatch<React.SetStateAction<any[]>>
) => {
  const logout = async (): Promise<void> => {
    try {
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        console.error('Logout error:', error);
        toast.error('Failed to log out');
        return;
      }
      
      setUser(null);
      setIsAuthenticated(false);
      toast.success('Logged out successfully');
    } catch (error) {
      console.error('Logout exception:', error);
      toast.error('An unexpected error occurred during logout');
    }
  };

  // Create profile fetching utilities with logout function
  const profileUtils = useProfileFetching(logout);

  // Destructure the utilities
  const { fetchUserProfile, fetchNotifications } = profileUtils;

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      console.log('Attempting login for:', email);
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      
      if (error) {
        console.error('Login error:', error);
        toast.error(error.message);
        return false;
      }
      
      // Auth state change will handle setting user state and showing success toast
      console.log('Login successful');
      return true;
    } catch (error) {
      console.error('Login exception:', error);
      toast.error('An unexpected error occurred during login');
      return false;
    }
  };
  
  const register = async (email: string, password: string, name: string): Promise<void> => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
            first_name: name.split(' ')[0],
            last_name: name.split(' ').slice(1).join(' '),
          }
        }
      });
      
      if (error) {
        console.error('Registration error:', error);
        toast.error(error.message);
        throw error;
      }
      
      toast.success('Registration successful! Please log in.');
    } catch (error) {
      console.error('Registration exception:', error);
      toast.error('An unexpected error occurred during registration');
      throw error;
    }
  };
  
  const resetPassword = async (email: string): Promise<void> => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      
      if (error) {
        console.error('Password reset error:', error);
        toast.error(error.message);
        throw error;
      }
      
      toast.success('Password reset email sent');
    } catch (error) {
      console.error('Password reset exception:', error);
      toast.error('An unexpected error occurred when sending the password reset email');
      throw error;
    }
  };
  
  const confirmPasswordReset = async (token: string, newPassword: string): Promise<void> => {
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });
      
      if (error) {
        console.error('Confirm password reset error:', error);
        toast.error(error.message);
        throw error;
      }
      
      toast.success('Password has been reset successfully');
    } catch (error) {
      console.error('Confirm password reset exception:', error);
      toast.error('An unexpected error occurred when resetting the password');
      throw error;
    }
  };
  
  const markNotificationAsRead = async (id: string) => {
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ read: true })
        .eq('id', id);
        
      if (error) {
        console.error('Error updating notification:', error);
        return;
      }
      
      setNotifications((prev) =>
        prev.map((notification) =>
          notification.id === id ? { ...notification, read: true } : notification
        )
      );
    } catch (error) {
      console.error('Exception when updating notification:', error);
    }
  };
  
  const switchRole = async (role: UserRole, user: UserProfile | null) => {
    if (user && user.role === 'app_owner') {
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
    if (user && user.role === 'app_owner') {
      try {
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
            .select('*')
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
          };
          
          setUser(impersonatedUser);
          toast.success(`Now impersonating ${impersonatedUser.name}`);
        }
      } catch (error) {
        console.error('Exception when impersonating user:', error);
        toast.error('Failed to impersonate user');
      }
    }
  };

  return {
    login,
    register,
    logout,
    resetPassword,
    confirmPasswordReset,
    markNotificationAsRead,
    switchRole,
    impersonateUser,
    fetchUserProfile,
    fetchNotifications
  };
};

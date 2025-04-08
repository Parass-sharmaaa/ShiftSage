
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { UserProfile } from "@/types";

export const useAuthBasicActions = (
  setUser: React.Dispatch<React.SetStateAction<any>>,
  setIsAuthenticated: React.Dispatch<React.SetStateAction<boolean>>
) => {
  // Track the current user data
  let currentUser: UserProfile | null = null;
  
  const getCurrentUser = (): UserProfile | null => {
    return currentUser;
  };
  
  const setCurrentUser = (user: UserProfile | null) => {
    currentUser = user;
    setUser(user);
  };

  const logout = async (): Promise<void> => {
    try {
      // Clear local state first to ensure UI updates immediately
      setCurrentUser(null);
      setIsAuthenticated(false);

      // Attempt to sign out from Supabase
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        // Log the error but don't display to user since we've already cleared local state
        console.error('Logout error:', error);
        
        // Only show error toast if it's not a "session not found" error
        if (!error.message.includes('session not found')) {
          toast.error('Failed to log out');
          return;
        }
      }
      
      toast.success('Logged out successfully');
    } catch (error) {
      console.error('Logout exception:', error);
      // Don't show error toast since we've already cleared local state
    }
  };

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

  return {
    login,
    register,
    logout,
    getCurrentUser,
    setCurrentUser
  };
};

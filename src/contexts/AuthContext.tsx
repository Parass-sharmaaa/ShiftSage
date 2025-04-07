
import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { User, UserRole, UserProfile, Notification } from '@/types';
import { AuthError, Session, User as SupabaseUser } from '@supabase/supabase-js';

export interface AuthContextType {
  isAuthenticated: boolean;
  user: UserProfile | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  confirmPasswordReset: (token: string, newPassword: string) => Promise<void>;
  notifications: Notification[];
  unreadNotificationsCount: number;
  markNotificationAsRead: (id: string) => void;
  switchRole: (role: UserRole) => void;
  impersonateUser: (userId: string) => void;
  isLoadingAuth: boolean;
}

export const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  user: null,
  login: async () => false,
  register: async () => {},
  logout: async () => {},
  resetPassword: async () => {},
  confirmPasswordReset: async () => {},
  notifications: [],
  unreadNotificationsCount: 0,
  markNotificationAsRead: () => {},
  switchRole: () => {},
  impersonateUser: () => {},
  isLoadingAuth: true,
});

export const useAuth = () => useContext(AuthContext);

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  
  // Set up auth state listener and get initial session
  useEffect(() => {
    console.log('Setting up auth state listener');
    
    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        console.log('Auth state changed:', event);
        setSession(session);
        
        if (session?.user) {
          // If session exists, user is authenticated
          setIsAuthenticated(true);
          
          // Fetch user profile from profiles table
          setTimeout(() => {
            fetchUserProfile(session.user);
          }, 0);
        } else {
          // If no session, user is not authenticated
          setIsAuthenticated(false);
          setUser(null);
          setIsLoadingAuth(false);
        }
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      console.log('Checking existing session:', session ? 'exists' : 'none');
      setSession(session);
      
      if (session?.user) {
        setIsAuthenticated(true);
        fetchUserProfile(session.user);
      } else {
        setIsLoadingAuth(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);
  
  // Fetch user profile from profiles table
  const fetchUserProfile = async (supabaseUser: SupabaseUser) => {
    try {
      console.log('Fetching user profile for:', supabaseUser.id);
      
      // Create a fallback user profile in case of database error
      const fallbackUserProfile: UserProfile = {
        id: supabaseUser.id,
        email: supabaseUser.email || '',
        name: supabaseUser.user_metadata?.name || supabaseUser.email || 'User',
        firstName: supabaseUser.user_metadata?.first_name || '',
        lastName: supabaseUser.user_metadata?.last_name || '',
        // Default to app_owner for the logged in user if there's a database error
        role: 'app_owner' as UserRole,
        department: '',
        position: '',
        shift: '',
        avatar: '',
        isActive: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        workerType: 'full_time',
      };
      
      // Try to fetch the profile from the database
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', supabaseUser.id)
        .single();
        
      if (error) {
        console.error('Error fetching user profile:', error);
        // Use fallback profile but show a toast notification
        toast.error('Error loading user profile. Using default settings.');
        setUser(fallbackUserProfile);
        setIsLoadingAuth(false);
        return;
      }
      
      if (data) {
        console.log('User profile found:', data);
        // Convert profile data to UserProfile
        const userProfile: UserProfile = {
          id: data.id,
          email: data.email,
          name: data.name,
          firstName: data.first_name || '',
          lastName: data.last_name || '',
          role: data.role as UserRole,
          department: data.department || '',
          position: data.position || '',
          shift: data.shift || '',
          avatar: data.avatar || '',
          isActive: data.is_active !== false,
          created_at: data.created_at || new Date().toISOString(),
          updated_at: data.updated_at || new Date().toISOString(),
          workerType: data.worker_type || 'full_time',
        };
        
        setUser(userProfile);
        
        // Fetch notifications for the user
        fetchNotifications(data.id);
      } else {
        // No profile found, use fallback
        console.log('No user profile found, using fallback');
        setUser(fallbackUserProfile);
      }
      
      setIsLoadingAuth(false);
    } catch (err) {
      // Handle any other exceptions
      console.error('Exception when fetching profile:', err);
      
      // Create fallback profile here to ensure it's defined
      const fallbackUserProfile: UserProfile = {
        id: supabaseUser.id,
        email: supabaseUser.email || '',
        name: supabaseUser.user_metadata?.name || supabaseUser.email || 'User',
        firstName: supabaseUser.user_metadata?.first_name || '',
        lastName: supabaseUser.user_metadata?.last_name || '',
        role: 'app_owner' as UserRole,
        department: '',
        position: '',
        shift: '',
        avatar: '',
        isActive: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        workerType: 'full_time',
      };
      
      setUser(fallbackUserProfile);
      toast.error('Error loading user profile. Using default settings.');
      setIsLoadingAuth(false);
    }
  };
  
  // Fetch notifications
  const fetchNotifications = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
        
      if (error) {
        console.error('Error fetching notifications:', error);
        return;
      }
      
      if (data) {
        setNotifications(data);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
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
      
      toast.success('Logged in successfully');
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
  
  const switchRole = async (role: UserRole) => {
    if (user && user.role === 'app_owner') {
      try {
        // Update local state first for immediate UI feedback
        setUser({
          ...user,
          role
        });
        
        // For app_owner users who can switch roles, we don't need to update the database
        // This is just a temporary switch for viewing the app as different roles
        toast.success(`Switched to ${role} role`);
      } catch (error) {
        console.error('Error switching role:', error);
        toast.error('Failed to switch role');
      }
    }
  };
  
  const impersonateUser = async (userId: string) => {
    if (user && user.role === 'app_owner') {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .single();
          
        if (error) {
          console.error('Error fetching user to impersonate:', error);
          toast.error('Failed to impersonate user');
          return;
        }
        
        if (data) {
          // Create user profile from data
          const impersonatedUser: UserProfile = {
            id: data.id,
            email: data.email,
            name: data.name,
            firstName: data.first_name || '',
            lastName: data.last_name || '',
            role: data.role as UserRole,
            department: data.department || '',
            position: data.position || '',
            shift: data.shift || '',
            avatar: data.avatar || '',
            isActive: data.is_active !== false,
            created_at: data.created_at || new Date().toISOString(),
            updated_at: data.updated_at || new Date().toISOString(),
            workerType: data.worker_type || 'full_time',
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
  
  const unreadNotificationsCount = notifications.filter(
    (notification) => !notification.read
  ).length;
  
  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        user,
        login,
        register,
        logout,
        resetPassword,
        confirmPasswordReset,
        notifications,
        unreadNotificationsCount,
        markNotificationAsRead,
        switchRole,
        impersonateUser,
        isLoadingAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

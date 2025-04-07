
import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../integrations/supabase/client';
import { toast } from 'sonner';

export type UserRole = 'department_head' | 'plant_manager' | 'hr' | 'super_admin' | 'employee' | 'app_owner';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: UserRole;
  department?: string;
  position?: string;
  shift?: string;
  firstName?: string;
  lastName?: string;
  isActive?: boolean;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
}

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
});

export const useAuth = () => useContext(AuthContext);

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  
  useEffect(() => {
    // Set up demo user and notifications for development
    const demoUser = {
      id: '1',
      email: 'user@example.com',
      name: 'Demo User',
      role: 'department_head' as UserRole,
      department: 'Engineering',
      position: 'Senior Engineer',
      shift: 'Morning',
      firstName: 'Demo',
      lastName: 'User',
      isActive: true
    };
    
    setUser(demoUser);
    setIsAuthenticated(true);
    
    // Demo notifications
    setNotifications([
      {
        id: '1',
        title: 'New overtime request',
        message: 'John Doe has submitted an overtime request',
        read: false,
        created_at: new Date().toISOString(),
      },
      {
        id: '2',
        title: 'Request approved',
        message: 'Your overtime request for April 5th has been approved',
        read: true,
        created_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      },
    ]);
  }, []);
  
  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      // In a real app, this would call supabase.auth.signInWithPassword
      console.log('Logging in with:', email, password);
      
      // Simulate successful login
      if (email && password) {
        const demoUser = {
          id: '1',
          email,
          name: 'Demo User',
          role: 'department_head' as UserRole,
          department: 'Engineering',
          position: 'Senior Engineer',
          shift: 'Morning',
          firstName: 'Demo',
          lastName: 'User',
          isActive: true
        };
        
        setUser(demoUser);
        setIsAuthenticated(true);
        toast.success('Logged in successfully');
        return true;
      } else {
        throw new Error('Invalid credentials');
      }
    } catch (error) {
      console.error('Login error:', error);
      toast.error('Login failed');
      return false;
    }
  };
  
  const register = async (email: string, password: string, name: string): Promise<void> => {
    try {
      // In a real app, this would call supabase.auth.signUp
      console.log('Registering with:', email, password, name);
      
      // Simulate successful registration
      if (email && password && name) {
        toast.success('Registration successful! Please log in.');
      } else {
        throw new Error('Invalid registration data');
      }
    } catch (error) {
      console.error('Registration error:', error);
      toast.error('Registration failed');
      throw error;
    }
  };
  
  const logout = async (): Promise<void> => {
    try {
      // In a real app, this would call supabase.auth.signOut
      setUser(null);
      setIsAuthenticated(false);
      toast.success('Logged out successfully');
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Logout failed');
    }
  };
  
  const resetPassword = async (email: string): Promise<void> => {
    try {
      // In a real app, this would call supabase.auth.resetPasswordForEmail
      console.log('Reset password for:', email);
      
      // Simulate successful password reset request
      if (email) {
        toast.success('Password reset email sent');
      } else {
        throw new Error('Invalid email');
      }
    } catch (error) {
      console.error('Password reset error:', error);
      toast.error('Failed to send password reset email');
      throw error;
    }
  };
  
  const confirmPasswordReset = async (token: string, newPassword: string): Promise<void> => {
    try {
      // In a real app, this would verify the token and change the password
      console.log('Confirming password reset with token:', token);
      
      // Simulate successful password reset
      if (token && newPassword) {
        toast.success('Password has been reset successfully');
      } else {
        throw new Error('Invalid token or password');
      }
    } catch (error) {
      console.error('Confirm password reset error:', error);
      toast.error('Failed to reset password');
      throw error;
    }
  };
  
  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((notification) =>
        notification.id === id ? { ...notification, read: true } : notification
      )
    );
  };
  
  const switchRole = (role: UserRole) => {
    if (user) {
      setUser({
        ...user,
        role
      });
      toast.success(`Switched to ${role} role`);
    }
  };
  
  const impersonateUser = (userId: string) => {
    // In a real app, this would fetch the user data from the backend
    console.log('Impersonating user:', userId);
    
    // For demo, just set a fake user with the given ID
    const impersonatedUser: UserProfile = {
      id: userId,
      email: `user${userId}@example.com`,
      name: `Impersonated User ${userId}`,
      role: 'employee',
      department: 'Sales',
      position: 'Sales Representative',
      shift: 'Afternoon',
      firstName: 'Impersonated',
      lastName: `User ${userId}`,
      isActive: true
    };
    
    setUser(impersonatedUser);
    toast.success(`Now impersonating ${impersonatedUser.name}`);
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
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

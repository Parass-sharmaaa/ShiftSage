import { Notification, UserProfile, UserRole } from "@/types";
import { Session } from "@supabase/supabase-js";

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
  deleteNotification: (id: string) => void;
  switchRole: (role: UserRole) => void;
  impersonateUser: (userId: string) => Promise<void>;
  isLoadingAuth: boolean;
  isLoggingOut?: boolean;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: UserProfile | null;
  session: Session | null;
  notifications: Notification[];
  isLoadingAuth: boolean;
  isLoggingOut?: boolean;
}

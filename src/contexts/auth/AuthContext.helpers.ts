import { createContext, useContext } from 'react';
import { AuthContextType } from './types';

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
  deleteNotification: () => {},
  switchRole: () => {},
  impersonateUser: async () => {},
  isLoadingAuth: true,
  isLoggingOut: false,
});

export const useAuth = () => useContext(AuthContext);

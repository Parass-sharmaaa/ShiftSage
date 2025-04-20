import React, { createContext, useContext } from 'react';
import { AuthContextType } from './types';
import { useAuthState } from './useAuthState';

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
  impersonateUser: async (_userId: string) => {},
  isLoadingAuth: true,
  isLoggingOut: false,
});

export const useAuth = () => useContext(AuthContext);

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [state, actions] = useAuthState();
  
  const unreadNotificationsCount = state.notifications.filter(
    (notification) => !notification.read
  ).length;
  
  const contextValue: AuthContextType = {
    isAuthenticated: state.isAuthenticated,
    user: state.user,
    login: actions.login,
    register: actions.register,
    logout: actions.logout,
    resetPassword: actions.resetPassword,
    confirmPasswordReset: actions.confirmPasswordReset,
    notifications: state.notifications,
    unreadNotificationsCount,
    markNotificationAsRead: actions.markNotificationAsRead,
    deleteNotification: actions.deleteNotification,
    switchRole: actions.switchRole,
    impersonateUser: actions.impersonateUser,
    isLoadingAuth: state.isLoadingAuth,
    isLoggingOut: state.isLoggingOut ?? false,
  };
  
  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};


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
  switchRole: () => {},
  impersonateUser: () => {},
  isLoadingAuth: true,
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
    switchRole: (role) => actions.switchRole(role, state.user),
    impersonateUser: (userId) => actions.impersonateUser(userId, state.user),
    isLoadingAuth: state.isLoadingAuth,
  };
  
  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

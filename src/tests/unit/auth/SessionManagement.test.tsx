import React from 'react';
import { render, act, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { AuthContext } from '@/contexts/auth/AuthContext.helpers';
import { AuthContextType } from '@/contexts/auth/types';
import { BrowserRouter } from 'react-router-dom';
import { UserProfile, UserRole } from '@/types';

// Mock the logger
jest.mock('@/lib/logger', () => ({
  debug: jest.fn(),
  error: jest.fn(),
  info: jest.fn(),
  action: jest.fn(),
}));

// Mock the sonner toast
jest.mock('sonner', () => ({
  toast: {
    error: jest.fn(),
    success: jest.fn(),
  },
}));

// Create a sample UserProfile for testing
const mockUserProfile: UserProfile = {
  id: 'test-user-id',
  name: 'Test User',
  firstName: 'Test',
  lastName: 'User',
  email: 'test@example.com',
  role: 'employee' as UserRole,
  department: 'IT',
  position: 'Developer',
  shift: 'Morning',
  avatar: '',
  isActive: true,
  createdAt: '2023-01-01T00:00:00.000Z',
  updatedAt: '2023-01-01T00:00:00.000Z',
  workerType: 'Full-time',
  companyId: 'company1',
  companyName: 'Test Company',
  status: 'Active',
  residency: 'Resident'
};

// Create a test component that uses the auth context for session state
const SessionIndicator: React.FC = () => {
  const { isAuthenticated, user, isLoadingAuth } = React.useContext(AuthContext);
  
  if (isLoadingAuth) {
    return <div>Loading session...</div>;
  }
  
  if (isAuthenticated && user) {
    return <div>User is authenticated as {user.name}</div>;
  }
  
  return <div>No active session</div>;
};

describe('Session Management', () => {
  // Setup mock auth context values
  const createMockAuthContext = (
    isAuthenticated = false,
    isLoadingAuth = false,
    user: UserProfile | null = null
  ): AuthContextType => ({
    isAuthenticated,
    isLoadingAuth,
    isLoggingOut: false,
    user,
    login: jest.fn(),
    register: jest.fn(),
    logout: jest.fn(),
    resetPassword: jest.fn(),
    confirmPasswordReset: jest.fn(),
    notifications: [],
    unreadNotificationsCount: 0,
    markNotificationAsRead: jest.fn(),
    deleteNotification: jest.fn(),
    switchRole: jest.fn(),
    impersonateUser: jest.fn(),
  });

  beforeEach(() => {
    // Reset all mocks before each test
    jest.clearAllMocks();
  });

  it('should show loading state when checking session', () => {
    const mockAuthContext = createMockAuthContext(false, true);

    render(
      <AuthContext.Provider value={mockAuthContext}>
        <BrowserRouter>
          <SessionIndicator />
        </BrowserRouter>
      </AuthContext.Provider>
    );

    // Should show loading state
    expect(screen.getByText('Loading session...')).toBeInTheDocument();
  });

  it('should show authenticated state for active session', () => {
    const mockAuthContext = createMockAuthContext(true, false, mockUserProfile);

    render(
      <AuthContext.Provider value={mockAuthContext}>
        <BrowserRouter>
          <SessionIndicator />
        </BrowserRouter>
      </AuthContext.Provider>
    );

    // Should show authenticated state
    expect(screen.getByText(`User is authenticated as ${mockUserProfile.name}`)).toBeInTheDocument();
  });

  it('should show unauthenticated state for no active session', () => {
    const mockAuthContext = createMockAuthContext(false, false);

    render(
      <AuthContext.Provider value={mockAuthContext}>
        <BrowserRouter>
          <SessionIndicator />
        </BrowserRouter>
      </AuthContext.Provider>
    );

    // Should show unauthenticated state
    expect(screen.getByText('No active session')).toBeInTheDocument();
  });

  it('should handle session timeout scenario', async () => {
    // Setup a component that simulates session timeout
    const SessionTimeoutSimulator: React.FC = () => {
      const [authState, setAuthState] = React.useState({
        isAuthenticated: true,
        isLoadingAuth: false,
        user: mockUserProfile
      });
      
      // Simulate session timeout after a short delay
      React.useEffect(() => {
        const timeoutId = setTimeout(() => {
          setAuthState({
            isAuthenticated: false,
            isLoadingAuth: false,
            user: null
          });
        }, 100);
        
        return () => clearTimeout(timeoutId);
      }, []);
      
      // Create auth context with the changing state
      const mockContext: AuthContextType = {
        ...createMockAuthContext(
          authState.isAuthenticated,
          authState.isLoadingAuth,
          authState.user
        )
      };
      
      return (
        <AuthContext.Provider value={mockContext}>
          <SessionIndicator />
        </AuthContext.Provider>
      );
    };
    
    render(
      <BrowserRouter>
        <SessionTimeoutSimulator />
      </BrowserRouter>
    );
    
    // Initially should show authenticated state
    expect(screen.getByText(`User is authenticated as ${mockUserProfile.name}`)).toBeInTheDocument();
    
    // After timeout, should show unauthenticated state
    await waitFor(() => {
      expect(screen.getByText('No active session')).toBeInTheDocument();
    });
  });

  it('should handle role switching', () => {
    // Create a mock implementation of role switching
    const switchRoleMock = jest.fn((newRole: UserRole) => {
      // Just a mock, no actual implementation
    });
    
    // Initial state with employee role
    const initialUser = { ...mockUserProfile, role: 'employee' as UserRole };
    
    const RoleSwitcher: React.FC = () => {
      const { user, switchRole } = React.useContext(AuthContext);
      
      return (
        <div>
          <div>Current role: {user?.role}</div>
          <button onClick={() => switchRole('department_head')}>
            Switch to Department Head
          </button>
        </div>
      );
    };
    
    const mockAuthContext = {
      ...createMockAuthContext(true, false, initialUser),
      switchRole: switchRoleMock
    };
    
    render(
      <AuthContext.Provider value={mockAuthContext}>
        <BrowserRouter>
          <RoleSwitcher />
        </BrowserRouter>
      </AuthContext.Provider>
    );
    
    // Should show current role
    expect(screen.getByText('Current role: employee')).toBeInTheDocument();
    
    // Click the switch role button
    screen.getByText('Switch to Department Head').click();
    
    // Should have called switchRole with correct role
    expect(switchRoleMock).toHaveBeenCalledWith('department_head');
  });
});

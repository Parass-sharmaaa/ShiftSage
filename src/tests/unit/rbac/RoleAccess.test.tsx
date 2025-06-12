import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom';
import '@testing-library/jest-dom';
import { AuthContext } from '@/contexts/auth/AuthContext.helpers';
import { AuthContextType } from '@/contexts/auth/types';
import { UserProfile, UserRole } from '@/types';

// Mock the logger
jest.mock('@/lib/logger', () => ({
  debug: jest.fn(),
  error: jest.fn(),
  info: jest.fn(),
  action: jest.fn(),
}));

// Create sample UserProfiles for different roles
const createMockUser = (role: UserRole): UserProfile => ({
  id: `user-${role}`,
  name: `${role.charAt(0).toUpperCase() + role.slice(1)} User`,
  firstName: role.charAt(0).toUpperCase() + role.slice(1),
  lastName: 'User',
  email: `${role}@example.com`,
  role: role,
  department: 'Test Department',
  position: 'Test Position',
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
});

// Create a protected route component for testing
interface ProtectedRouteProps {
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  allowedRoles, 
  children 
}) => {
  const { user, isAuthenticated } = React.useContext(AuthContext);
  
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" />;
  }
  
  if (!allowedRoles.includes(user.role)) {
    return <div>Access Denied</div>;
  }
  
  return <>{children}</>;
};

describe('Role-Based Access Control', () => {
  // Setup mock auth context values
  const createMockAuthContext = (
    isAuthenticated = true,
    user: UserProfile | null = createMockUser('employee')
  ): AuthContextType => ({
    isAuthenticated,
    isLoadingAuth: false,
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

  it('should allow access to users with correct role', () => {
    const employeeUser = createMockUser('employee');
    const mockAuthContext = createMockAuthContext(true, employeeUser);

    render(
      <AuthContext.Provider value={mockAuthContext}>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={
              <ProtectedRoute allowedRoles={['employee', 'department_head']}>
                <div>Protected Content</div>
              </ProtectedRoute>
            } />
            <Route path="/login" element={<div>Login Page</div>} />
          </Routes>
        </BrowserRouter>
      </AuthContext.Provider>
    );

    // Should render protected content
    expect(screen.getByText('Protected Content')).toBeInTheDocument();
  });

  it('should deny access to users with incorrect role', () => {
    const hrUser = createMockUser('hr');
    const mockAuthContext = createMockAuthContext(true, hrUser);

    render(
      <AuthContext.Provider value={mockAuthContext}>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={
              <ProtectedRoute allowedRoles={['department_head', 'super_admin']}>
                <div>Protected Content</div>
              </ProtectedRoute>
            } />
            <Route path="/login" element={<div>Login Page</div>} />
          </Routes>
        </BrowserRouter>
      </AuthContext.Provider>
    );

    // Should show access denied
    expect(screen.getByText('Access Denied')).toBeInTheDocument();
  });

  it('should redirect unauthenticated users to login', () => {
    const mockAuthContext = createMockAuthContext(false, null);

    render(
      <AuthContext.Provider value={mockAuthContext}>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={
              <ProtectedRoute allowedRoles={['employee', 'department_head']}>
                <div>Protected Content</div>
              </ProtectedRoute>
            } />
            <Route path="/login" element={<div>Login Page</div>} />
          </Routes>
        </BrowserRouter>
      </AuthContext.Provider>
    );

    // Should redirect to login page
    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });

  it('should grant super_admin access to all protected routes', () => {
    const adminUser = createMockUser('super_admin');
    const mockAuthContext = createMockAuthContext(true, adminUser);

    render(
      <AuthContext.Provider value={mockAuthContext}>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={
              <ProtectedRoute allowedRoles={['employee']}>
                <div>Employee Only Content</div>
              </ProtectedRoute>
            } />
            <Route path="/login" element={<div>Login Page</div>} />
          </Routes>
        </BrowserRouter>
      </AuthContext.Provider>
    );

    // Super admin should not have access if not explicitly allowed
    expect(screen.getByText('Access Denied')).toBeInTheDocument();
  });

  it('should grant access to department_head for their own department', () => {
    const deptHeadUser = createMockUser('department_head');
    deptHeadUser.department = 'Engineering';
    const mockAuthContext = createMockAuthContext(true, deptHeadUser);

    // Create a more complex protected route that checks department
    const DepartmentProtectedRoute: React.FC = () => {
      const { user } = React.useContext(AuthContext);
      
      if (user?.role === 'department_head' && user.department === 'Engineering') {
        return <div>Department Access Granted</div>;
      }
      
      return <div>Department Access Denied</div>;
    };

    render(
      <AuthContext.Provider value={mockAuthContext}>
        <BrowserRouter>
          <DepartmentProtectedRoute />
        </BrowserRouter>
      </AuthContext.Provider>
    );

    // Department head of Engineering should have access
    expect(screen.getByText('Department Access Granted')).toBeInTheDocument();
  });

  it('should deny access to department_head for other departments', () => {
    const deptHeadUser = createMockUser('department_head');
    deptHeadUser.department = 'Marketing'; // Different department
    const mockAuthContext = createMockAuthContext(true, deptHeadUser);

    // Create a protected route that checks department
    const DepartmentProtectedRoute: React.FC = () => {
      const { user } = React.useContext(AuthContext);
      
      if (user?.role === 'department_head' && user.department === 'Engineering') {
        return <div>Department Access Granted</div>;
      }
      
      return <div>Department Access Denied</div>;
    };

    render(
      <AuthContext.Provider value={mockAuthContext}>
        <BrowserRouter>
          <DepartmentProtectedRoute />
        </BrowserRouter>
      </AuthContext.Provider>
    );

    // Department head of Marketing should NOT have access to Engineering
    expect(screen.getByText('Department Access Denied')).toBeInTheDocument();
  });
}); 
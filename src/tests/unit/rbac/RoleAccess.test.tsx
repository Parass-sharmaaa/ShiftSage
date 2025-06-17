import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom';
import '@testing-library/jest-dom';
import { AuthContext } from '@/contexts/auth/AuthContext.helpers';
import { UserRole } from '@/types';
import { createMockUserProfile, createMockAuthContext } from '@/tests/helpers/testUtils';

// Mock the logger
jest.mock('@/lib/logger', () => ({
  debug: jest.fn(),
  error: jest.fn(),
  info: jest.fn(),
  action: jest.fn(),
}));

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
  beforeEach(() => {
    // Reset all mocks before each test
    jest.clearAllMocks();
  });

  it('should allow access to users with correct role', () => {
    const employeeUser = createMockUserProfile('employee');
    const mockAuthContext = createMockAuthContext(true, false, employeeUser);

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
    const hrUser = createMockUserProfile('hr');
    const mockAuthContext = createMockAuthContext(true, false, hrUser);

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
    const mockAuthContext = createMockAuthContext(false, false, null);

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

  it('should grant access only to explicitly allowed roles', () => {
    const adminUser = createMockUserProfile('super_admin');
    const mockAuthContext = createMockAuthContext(true, false, adminUser);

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
    const deptHeadUser = createMockUserProfile('department_head');
    deptHeadUser.department = 'Engineering';
    const mockAuthContext = createMockAuthContext(true, false, deptHeadUser);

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

    expect(screen.getByText('Department Access Granted')).toBeInTheDocument();
  });
}); 
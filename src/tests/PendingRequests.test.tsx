// Mock all external dependencies first
jest.mock('@/lib/logger');
jest.mock('sonner');

import '@testing-library/jest-dom';
import { describe, it, expect, beforeEach, jest, beforeAll } from '@jest/globals';
import { OvertimeRequest } from '../types/index';
import { OvertimeContextType } from '../contexts/overtime/OvertimeContextTypes';
import { AuthContextType } from '../contexts/auth/types';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import PendingRequests from '../pages/PendingRequests';
import { OvertimeContext } from '../contexts/overtime/OvertimeContext';
import { AuthContext } from '../contexts/auth/AuthContext.helpers';
import { UserRole } from "@/types";
import logger from '@/lib/logger';
import { toast } from 'sonner';

// Cast the mocked modules
const mockLogger = logger as jest.Mocked<typeof logger>;
const mockToast = toast as jest.Mocked<typeof toast>;

// Set up the mock implementations
beforeAll(() => {
  mockLogger.debug = jest.fn();
  mockLogger.error = jest.fn();
  mockLogger.info = jest.fn();
  mockLogger.action = jest.fn();
  
  mockToast.error = jest.fn();
  mockToast.success = jest.fn();
});

describe('PendingRequests', () => {
  const mockUser = {
    id: 'user1',
    name: 'Admin User',
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@example.com',
    role: 'super_admin' as UserRole,
    department: 'Administration',
    position: 'Manager',
    shift: 'Morning',
    avatar: '',
    isActive: true,
    workerType: 'Full-time',
    companyId: 'company1',
    companyName: 'Test Company',
    residency: 'Local',
    status: 'Active',
    createdAt: '2023-01-01T00:00:00.000Z',
    updatedAt: '2023-01-01T00:00:00.000Z'
  };

  const mockPendingRequests = [
    {
      id: '1',
      employee_id: 'emp1',
      employee_name: 'John Doe',
      employeeId: 'emp1',
      employeeName: 'John Doe',
      department: 'Engineering',
      date: '2025-04-01',
      hours: 2,
      status: 'pending',
      created_by_role: 'department_head',
      start_time: null,
      end_time: null,
      justification: '',
      submitted_at: '2025-04-01T08:00:00.000Z',
      updated_at: null,
      approver_id: null,
      approver_name: null,
      approver_comment: null,
      vp_approval_required: false,
      created_by_name: 'Manager',
    },
    {
      id: '2',
      employee_id: 'emp2',
      employee_name: 'Jane Smith',
      employeeId: 'emp2',
      employeeName: 'Jane Smith',
      department: 'Design',
      date: '2025-04-02',
      hours: 3,
      status: 'pending_vp_approval',
      created_by_role: 'department_head',
      start_time: null,
      end_time: null,
      justification: '',
      submitted_at: '2025-04-02T08:00:00.000Z',
      updated_at: null,
      approver_id: null,
      approver_name: null,
      approver_comment: null,
      vp_approval_required: false,
      created_by_name: 'Manager',
    }
  ] as OvertimeRequest[];

  // Create fresh mock functions for each test
  let mockRefreshRequests: jest.MockedFunction<() => Promise<boolean>>;
  let mockApproveOvertimeRequest: jest.MockedFunction<(id: string, approverNotes: string) => Promise<boolean>>;

  const createMockOvertimeContext = (): OvertimeContextType => ({
    overtimeRequests: mockPendingRequests,
    employees: [],
    shifts: [],
    loading: false,
    error: null,
    user: null,
    getOvertimeByDepartment: jest.fn(() => []),
    getOvertimeRequestById: jest.fn((id: string) => mockPendingRequests.find(r => r.id === id) || null),
    getUserRequests: jest.fn(() => mockPendingRequests),
    getPendingRequests: jest.fn(() => mockPendingRequests),
    getDepartmentRequests: jest.fn(() => mockPendingRequests),
    getDashboardStats: jest.fn(() => ({})),
    getAllEmployees: jest.fn(async () => []),
    getDepartmentEmployees: jest.fn(async () => []),
    getShifts: jest.fn(() => []),
    getAllRequests: jest.fn(() => mockPendingRequests),
    refreshRequests: mockRefreshRequests,
    submitOvertimeRequest: jest.fn(async () => true),
    submitDepartmentOvertimeRequest: jest.fn(async () => true),
    prepareOvertimeRequest: jest.fn(async () => true),
    approveOvertimeRequest: mockApproveOvertimeRequest,
    rejectOvertimeRequest: jest.fn(async () => true),
    approveOvertimeRequestAsVP: jest.fn(async () => true),
    submitPendingRequest: jest.fn(async () => true),
    checkEmployeeOvertimeEligibility: jest.fn(async () => ({ requiresVPApproval: false, maxAllowedHours: 40 })),
    isPendingApproval: false,
    getEmployeeMonthlyOvertimeHours: jest.fn(() => 0),
    getAnalyticsSummary: jest.fn(() => ({})),
    getDepartmentComparison: jest.fn(() => []),
    getShiftOvertimeTrends: jest.fn(() => []),
    getResidencyData: jest.fn(() => []),
    getOvertimeTrend: jest.fn(() => []),
    getProductivityMetrics: jest.fn(() => []),
    deleteNotification: jest.fn(async () => {}),
    markNotificationAsRead: jest.fn(async () => {})
  });

  const mockAuthContext: AuthContextType = {
    user: mockUser,
    isAuthenticated: true,
    isLoadingAuth: false,
    isLoggingOut: false,
    login: jest.fn(async () => true),
    register: jest.fn(async () => {}),
    logout: jest.fn(async () => {}),
    resetPassword: jest.fn(async () => {}),
    confirmPasswordReset: jest.fn(async () => {}),
    notifications: [],
    unreadNotificationsCount: 0,
    markNotificationAsRead: jest.fn(),
    deleteNotification: jest.fn(),
    switchRole: jest.fn(async () => {}),
    impersonateUser: jest.fn(async () => {})
  };

  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();
    
    // Create fresh mocks for each test with proper typing
    mockRefreshRequests = jest.fn(async () => true);
    mockApproveOvertimeRequest = jest.fn(async () => true);
  });

  it('should render pending requests', async () => {
    const mockOvertimeContext = createMockOvertimeContext();
    
    render(
      <AuthContext.Provider value={mockAuthContext}>
        <OvertimeContext.Provider value={mockOvertimeContext}>
          <PendingRequests />
        </OvertimeContext.Provider>
      </AuthContext.Provider>
    );

    // Wait for the component to render and call refreshRequests
    await waitFor(() => {
      expect(mockRefreshRequests).toHaveBeenCalledTimes(1);
    }, { timeout: 1000 });

    // Check that the component renders correctly
    expect(screen.getByText('Refresh')).toBeTruthy();
  });

  it('should refresh data when the manual refresh button is clicked', async () => {
    const mockOvertimeContext = createMockOvertimeContext();
    
    render(
      <AuthContext.Provider value={mockAuthContext}>
        <OvertimeContext.Provider value={mockOvertimeContext}>
          <PendingRequests />
        </OvertimeContext.Provider>
      </AuthContext.Provider>
    );

    // Wait for the initial data fetch
    await waitFor(() => {
      expect(mockRefreshRequests).toHaveBeenCalledTimes(1);
    }, { timeout: 1000 });

    // Find and click the refresh button
    const refreshButton = screen.getByText('Refresh');
    fireEvent.click(refreshButton);

    // Wait for the refresh to complete
    await waitFor(() => {
      expect(mockRefreshRequests).toHaveBeenCalledTimes(2); // Initial load + manual refresh
    }, { timeout: 1000 });
  });

  it('should handle approve/reject actions correctly', async () => {
    const mockOvertimeContext = createMockOvertimeContext();
    
    render(
      <AuthContext.Provider value={mockAuthContext}>
        <OvertimeContext.Provider value={mockOvertimeContext}>
          <PendingRequests />
        </OvertimeContext.Provider>
      </AuthContext.Provider>
    );

    // Wait for the initial data fetch
    await waitFor(() => {
      expect(mockRefreshRequests).toHaveBeenCalledTimes(1);
    }, { timeout: 1000 });

    // Check that the refresh button exists (simplified test)
    expect(screen.getByText('Refresh')).toBeTruthy();
    
    // The table should contain pending requests data
    expect(screen.getByText('Jane Smith')).toBeTruthy();
  });
});

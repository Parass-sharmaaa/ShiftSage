/**
 * Common test utilities for ShiftSage tests
 * 
 * This file contains reusable test utilities, mocks, and helper functions
 * that can be used across test files to reduce duplication.
 */

import { UserProfile, UserRole } from '@/types';
import { AuthContextType } from '@/contexts/auth/types';
import { OvertimeContextType } from '@/contexts/overtime/OvertimeContextTypes';
import { QueryClient } from '@tanstack/react-query';

/**
 * Create a mock user profile for testing
 */
export const createMockUserProfile = (role: UserRole = 'department_head'): UserProfile => ({
  id: 'test-user-id',
  name: 'Test User',
  firstName: 'Test',
  lastName: 'User',
  email: 'test@example.com',
  role: role,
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
});

/**
 * Create a mock auth context for testing
 */
export const createMockAuthContext = (
  isAuthenticated = true,
  isLoadingAuth = false,
  user: UserProfile | null = createMockUserProfile()
): AuthContextType => ({
  isAuthenticated,
  isLoadingAuth,
  isLoggingOut: false,
  user,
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
});

/**
 * Create a mock overtime context for testing
 */
export const createMockOvertimeContext = (
  overtimeRequests = [],
  employees = [],
  loading = false
): OvertimeContextType => ({
  overtimeRequests,
  employees,
  shifts: [],
  loading,
  error: null,
  user: null,
  getOvertimeRequestById: jest.fn(() => null),
  getUserRequests: jest.fn(() => []),
  getPendingRequests: jest.fn(() => []),
  getDepartmentRequests: jest.fn(() => []),
  getDashboardStats: jest.fn(() => ({})),
  getAllEmployees: jest.fn(async () => []),
  getDepartmentEmployees: jest.fn(async () => []),
  getShifts: jest.fn(() => []),
  getAllRequests: jest.fn(() => []),
  refreshRequests: jest.fn(async () => true),
  submitOvertimeRequest: jest.fn(async () => true),
  submitDepartmentOvertimeRequest: jest.fn(async () => true),
  prepareOvertimeRequest: jest.fn(async () => true),
  approveOvertimeRequest: jest.fn(async () => true),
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
  markNotificationAsRead: jest.fn(async () => {}),
  getOvertimeByDepartment: jest.fn(() => [])
});

/**
 * Create a test query client for testing
 */
export const createTestQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
    },
  },
});

/**
 * Mock logger object for testing
 */
export const mockLogger = {
  debug: jest.fn(),
  error: jest.fn(),
  info: jest.fn(),
  action: jest.fn(),
};

/**
 * Mock toast object for testing
 */
export const mockToast = {
  error: jest.fn(),
  success: jest.fn(),
}; 
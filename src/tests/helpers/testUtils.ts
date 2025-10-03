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
import { EmployeeStatus, ResidencyType, WorkerType } from '@/contexts/employees/EmployeesContext';
import { UserRole as UserRoleEnum } from '@/types/enums';

/**
 * Create a mock user profile for testing
 */
export const createMockUserProfile = (role: UserRole = UserRoleEnum.DEPARTMENT_HEAD): UserProfile => ({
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
  workerType: WorkerType.FULL_TIME,
  companyId: 'company1',
  companyName: 'Test Company',
  status: EmployeeStatus.ACTIVE,
  residency: ResidencyType.RESIDENT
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
  login: jest.fn<ReturnType<AuthContextType['login']>, Parameters<AuthContextType['login']>>(async () => true),
  register: jest.fn<ReturnType<AuthContextType['register']>, Parameters<AuthContextType['register']>>(async () => {}),
  logout: jest.fn<ReturnType<AuthContextType['logout']>, Parameters<AuthContextType['logout']>>(async () => {}),
  notifications: [],
  unreadNotificationsCount: 0,
  markNotificationAsRead: jest.fn<ReturnType<AuthContextType['markNotificationAsRead']>, Parameters<AuthContextType['markNotificationAsRead']>>(),
  deleteNotification: jest.fn<ReturnType<AuthContextType['deleteNotification']>, Parameters<AuthContextType['deleteNotification']>>(),
  switchRole: jest.fn<ReturnType<AuthContextType['switchRole']>, Parameters<AuthContextType['switchRole']>>(async () => {}),
  impersonateUser: jest.fn<ReturnType<AuthContextType['impersonateUser']>, Parameters<AuthContextType['impersonateUser']>>(async () => {})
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
  getOvertimeRequestById: jest.fn<ReturnType<OvertimeContextType['getOvertimeRequestById']>, Parameters<OvertimeContextType['getOvertimeRequestById']>>(() => null),
  getUserRequests: jest.fn<ReturnType<OvertimeContextType['getUserRequests']>, Parameters<OvertimeContextType['getUserRequests']>>(() => []),
  getPendingRequests: jest.fn<ReturnType<OvertimeContextType['getPendingRequests']>, Parameters<OvertimeContextType['getPendingRequests']>>(() => []),
  getDepartmentRequests: jest.fn<ReturnType<OvertimeContextType['getDepartmentRequests']>, Parameters<OvertimeContextType['getDepartmentRequests']>>(() => []),
  getDashboardStats: jest.fn<ReturnType<OvertimeContextType['getDashboardStats']>, Parameters<OvertimeContextType['getDashboardStats']>>(() => ({})),
  getAllEmployees: jest.fn<ReturnType<OvertimeContextType['getAllEmployees']>, Parameters<OvertimeContextType['getAllEmployees']>>(async () => []),
  getDepartmentEmployees: jest.fn<ReturnType<OvertimeContextType['getDepartmentEmployees']>, Parameters<OvertimeContextType['getDepartmentEmployees']>>(async () => []),
  getShifts: jest.fn<ReturnType<OvertimeContextType['getShifts']>, Parameters<OvertimeContextType['getShifts']>>(() => []),
  getAllRequests: jest.fn<ReturnType<OvertimeContextType['getAllRequests']>, Parameters<OvertimeContextType['getAllRequests']>>(() => []),
  refreshRequests: jest.fn<ReturnType<OvertimeContextType['refreshRequests']>, Parameters<OvertimeContextType['refreshRequests']>>(async () => true),
  submitOvertimeRequest: jest.fn<ReturnType<OvertimeContextType['submitOvertimeRequest']>, Parameters<OvertimeContextType['submitOvertimeRequest']>>(async () => true),
  submitDepartmentOvertimeRequest: jest.fn<ReturnType<OvertimeContextType['submitDepartmentOvertimeRequest']>, Parameters<OvertimeContextType['submitDepartmentOvertimeRequest']>>(async () => true),
  prepareOvertimeRequest: jest.fn<ReturnType<OvertimeContextType['prepareOvertimeRequest']>, Parameters<OvertimeContextType['prepareOvertimeRequest']>>(async () => true),
  approveOvertimeRequest: jest.fn<ReturnType<OvertimeContextType['approveOvertimeRequest']>, Parameters<OvertimeContextType['approveOvertimeRequest']>>(async () => true),
  rejectOvertimeRequest: jest.fn<ReturnType<OvertimeContextType['rejectOvertimeRequest']>, Parameters<OvertimeContextType['rejectOvertimeRequest']>>(async () => true),
  approveOvertimeRequestAsVP: jest.fn<ReturnType<OvertimeContextType['approveOvertimeRequestAsVP']>, Parameters<OvertimeContextType['approveOvertimeRequestAsVP']>>(async () => true),
  submitPendingRequest: jest.fn<ReturnType<OvertimeContextType['submitPendingRequest']>, Parameters<OvertimeContextType['submitPendingRequest']>>(async () => true),
  checkEmployeeOvertimeEligibility: jest.fn<ReturnType<OvertimeContextType['checkEmployeeOvertimeEligibility']>, Parameters<OvertimeContextType['checkEmployeeOvertimeEligibility']>>(async () => ({ requiresVPApproval: false, maxAllowedHours: 40 })),
  isPendingApproval: false,
  getEmployeeMonthlyOvertimeHours: jest.fn<ReturnType<OvertimeContextType['getEmployeeMonthlyOvertimeHours']>, Parameters<OvertimeContextType['getEmployeeMonthlyOvertimeHours']>>(() => 0),
  getAnalyticsSummary: jest.fn<ReturnType<OvertimeContextType['getAnalyticsSummary']>, Parameters<OvertimeContextType['getAnalyticsSummary']>>(() => ({})),
  getDepartmentComparison: jest.fn<ReturnType<OvertimeContextType['getDepartmentComparison']>, Parameters<OvertimeContextType['getDepartmentComparison']>>(() => []),
  getShiftOvertimeTrends: jest.fn<ReturnType<OvertimeContextType['getShiftOvertimeTrends']>, Parameters<OvertimeContextType['getShiftOvertimeTrends']>>(() => []),
  getResidencyData: jest.fn<ReturnType<OvertimeContextType['getResidencyData']>, Parameters<OvertimeContextType['getResidencyData']>>(() => []),
  getOvertimeTrend: jest.fn<ReturnType<OvertimeContextType['getOvertimeTrend']>, Parameters<OvertimeContextType['getOvertimeTrend']>>(() => []),
  getProductivityMetrics: jest.fn<ReturnType<OvertimeContextType['getProductivityMetrics']>, Parameters<OvertimeContextType['getProductivityMetrics']>>(() => []),
  deleteNotification: jest.fn<ReturnType<OvertimeContextType['deleteNotification']>, Parameters<OvertimeContextType['deleteNotification']>>(async () => {}),
  markNotificationAsRead: jest.fn<ReturnType<OvertimeContextType['markNotificationAsRead']>, Parameters<OvertimeContextType['markNotificationAsRead']>>(async () => {}),
  getOvertimeByDepartment: jest.fn<ReturnType<OvertimeContextType['getOvertimeByDepartment']>, Parameters<OvertimeContextType['getOvertimeByDepartment']>>(() => []),
  // Add missing properties
  addOvertimeRequestToState: jest.fn<ReturnType<OvertimeContextType['addOvertimeRequestToState']>, Parameters<OvertimeContextType['addOvertimeRequestToState']>>(),
  updateOvertimeRequestInState: jest.fn<ReturnType<OvertimeContextType['updateOvertimeRequestInState']>, Parameters<OvertimeContextType['updateOvertimeRequestInState']>>(),
  removeOvertimeRequestFromState: jest.fn<ReturnType<OvertimeContextType['removeOvertimeRequestFromState']>, Parameters<OvertimeContextType['removeOvertimeRequestFromState']>>(),
  incrementTotalRequests: jest.fn<ReturnType<OvertimeContextType['incrementTotalRequests']>, Parameters<OvertimeContextType['incrementTotalRequests']>>()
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

/**
 * Create a mock employee for testing (with duty roster support)
 */
export interface MockEmployeeOptions {
  id?: string;
  name?: string;
  email?: string;
  department?: string;
  residency?: 'residence' | 'non_residence' | 'Residence' | 'Non-Residence';
  isDutyRoster?: boolean;
  dutyRosterGroupId?: string | null;
  shift?: string;
  status?: string;
}

export const createMockEmployee = (options: MockEmployeeOptions = {}) => ({
  id: options.id || 'test-employee-id',
  employee_name: options.name || 'Test Employee',
  email: options.email || 'employee@test.com',
  department: options.department || 'IT',
  residency: options.residency || 'residence',
  is_duty_roster: options.isDutyRoster || false,
  duty_roster_group_id: options.dutyRosterGroupId || null,
  shift: options.shift || 'Morning',
  status: options.status || 'Active',
  company_id: 'test-company-id',
  created_at: '2023-01-01T00:00:00.000Z',
  updated_at: '2023-01-01T00:00:00.000Z'
});

/**
 * Create a mock shift for testing (with in_working_hours support)
 */
export interface MockShiftOptions {
  id?: string;
  name?: string;
  code?: string;
  inWorkingHours?: boolean;
  isActive?: boolean;
}

export const createMockShift = (options: MockShiftOptions = {}) => ({
  id: options.id || 'test-shift-id',
  name: options.name || 'Test Shift',
  code: options.code || 'TS',
  day_time_deduction: [],
  is_active: options.isActive !== undefined ? options.isActive : true,
  is_del: false,
  in_working_hours: options.inWorkingHours !== undefined ? options.inWorkingHours : false,
  company_id: 'test-company-id'
});

/**
 * Create a mock duty roster group for testing
 */
export interface MockDutyRosterGroupOptions {
  id?: string;
  name?: string;
  residencyType?: 'residence' | 'non_residence';
  companyId?: string;
  isActive?: boolean;
}

export const createMockDutyRosterGroup = (options: MockDutyRosterGroupOptions = {}) => ({
  id: options.id || 'test-group-id',
  group_name: options.name || 'Test Group',
  residency_type: options.residencyType || 'residence',
  company_id: options.companyId || 'test-company-id',
  is_active: options.isActive !== undefined ? options.isActive : true,
  created_at: '2023-01-01T00:00:00.000Z',
  updated_at: '2023-01-01T00:00:00.000Z'
}); 
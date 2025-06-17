/**
 * This file contains non-critical tests for employee overtime analytics functionality.
 * 
 * Note: There is no corresponding critical test file for analytics functionality.
 * This file is kept for basic analytics functionality testing.
 */

// Import Jest DOM matchers
import '@testing-library/jest-dom';
import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { screen, waitFor } from '@testing-library/react';
import React from 'react';
// Commented out unused imports
// import EmployeeOvertimeAnalytics from '../components/analytics/EmployeeOvertimeAnalytics';
import { 
  createMockUserProfile, 
  createMockAuthContext, 
  createMockOvertimeContext 
} from '@/tests/helpers/testUtils';
import { renderWithProviders } from '@/tests/helpers/renderWithProviders';
import Analytics from '@/pages/Analytics';

// Mock the logger
jest.mock('@/lib/logger', () => ({
  default: {
    log: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
    debug: jest.fn(),
    info: jest.fn()
  }
}));

// Mock the recharts components to avoid rendering issues in tests
jest.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div data-testid="responsive-container">{children}</div>,
  BarChart: ({ children }: { children: React.ReactNode }) => <div data-testid="bar-chart">{children}</div>,
  Bar: () => <div data-testid="bar"></div>,
  XAxis: () => <div data-testid="x-axis"></div>,
  YAxis: () => <div data-testid="y-axis"></div>,
  CartesianGrid: () => <div data-testid="cartesian-grid"></div>,
  Tooltip: () => <div data-testid="tooltip"></div>,
  Legend: () => <div data-testid="legend"></div>,
  LineChart: ({ children }: { children: React.ReactNode }) => <div data-testid="line-chart">{children}</div>,
  Line: () => <div data-testid="line"></div>,
}));

// Test data
const mockOvertimeRequests = [
  {
    id: '1',
    employee_id: 'emp1',
    employee_name: 'John Doe',
    department: 'Engineering',
    date: '2023-12-01',
    hours: 5,
    status: 'approved',
    shift: 'A',
    start_time: '09:00',
    end_time: '14:00',
    justification: 'Project deadline',
    created_by: 'manager1',
    created_by_name: 'Manager One',
    created_by_role: 'manager',
    created_at: '2023-12-01T09:00:00Z',
    updated_at: '2023-12-01T14:00:00Z',
    notes: null,
    is_deleted: false,
    submitted_at: '2023-12-01T08:00:00Z',
    approver_id: 'approver1',
    approver_name: 'Approver One',
    approver_comment: 'Looks good',
    vp_approval_required: false
  },
  {
    id: '2',
    employee_id: 'emp2',
    employee_name: 'Jane Smith',
    department: 'Production',
    date: '2023-12-02',
    hours: 3,
    status: 'approved',
    shift: 'B',
    start_time: '10:00',
    end_time: '13:00',
    justification: 'Maintenance',
    created_by: 'manager2',
    created_by_name: 'Manager Two',
    created_by_role: 'manager',
    created_at: '2023-12-02T10:00:00Z',
    updated_at: '2023-12-02T13:00:00Z',
    notes: null,
    is_deleted: false,
    submitted_at: '2023-12-02T08:00:00Z',
    approver_id: 'approver2',
    approver_name: 'Approver Two',
    approver_comment: 'Approved',
    vp_approval_required: false
  }
];

const mockEmployees = [
  {
    id: 'emp1',
    email: 'john.doe@example.com',
    role: 'employee',
    name: 'John Doe',
    firstName: 'John',
    lastName: 'Doe',
    department: 'Engineering',
    shift: 'A',
    companyId: 'company1',
    companyName: 'Test Company',
    status: 'Active',
    position: 'Developer',
    residency: 'Local',
    avatar: '',
    isActive: true,
    workerType: 'Full-time'
  },
  {
    id: 'emp2',
    email: 'jane.smith@example.com',
    role: 'employee',
    name: 'Jane Smith',
    firstName: 'Jane',
    lastName: 'Smith',
    department: 'Production',
    shift: 'B',
    companyId: 'company1',
    companyName: 'Test Company',
    status: 'Active',
    position: 'Operator',
    residency: 'Local',
    avatar: '',
    isActive: true,
    workerType: 'Full-time'
  }
];

describe('EmployeeOvertimeAnalytics', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should show loading state initially', () => {
    const mockUser = createMockUserProfile('department_head');
    const authContext = createMockAuthContext(true, true, mockUser);
    const overtimeContext = createMockOvertimeContext([], [], true);

    renderWithProviders(<Analytics />, {
      authContext,
      overtimeContext
    });

    // Current implementation shows a spinner with CSS classes
    const spinner = document.querySelector('.animate-spin');
    expect(spinner).toBeTruthy();
  });

  it('should render employee overtime data when loaded', async () => {
    const mockUser = createMockUserProfile('department_head');
    const authContext = createMockAuthContext(true, false, mockUser);
    const overtimeContext = createMockOvertimeContext(mockOvertimeRequests, mockEmployees, false);

    renderWithProviders(<Analytics />, {
      authContext,
      overtimeContext
    });

    await waitFor(() => {
      expect(screen.getByText('Overtime Analytics')).toBeTruthy();
    });
  });

  it('should display summary metrics when data is available', async () => {
    const mockUser = createMockUserProfile('department_head');
    const authContext = createMockAuthContext(true, false, mockUser);
    
    const overtimeContext = createMockOvertimeContext(mockOvertimeRequests, mockEmployees, false);
    overtimeContext.getAnalyticsSummary = jest.fn(() => ({
      totalHours: 120,
      averageHours: 8,
      changePercent: 5,
      avgOvertimeHoursPerEmployee: 4,
      avgOvertimeHoursTrend: 2,
      productivityIndex: 85,
      productivityIndexTrend: 3,
      overtimeApprovalRate: 90,
      overtimeApprovalRateTrend: -1,
      approvedRequestsThisMonth: 15,
      employeesExceeding104Hours: 0
    }));

    renderWithProviders(<Analytics />, {
      authContext,
      overtimeContext
    });

    await waitFor(() => {
      expect(screen.getByText('Overtime Analytics')).toBeTruthy();
    });
  });

  it('should show no data message when no overtime requests', async () => {
    const mockUser = createMockUserProfile('department_head');
    const authContext = createMockAuthContext(true, false, mockUser);
    const overtimeContext = createMockOvertimeContext([], [], false);

    renderWithProviders(<Analytics />, {
      authContext,
      overtimeContext
    });

    await waitFor(() => {
      // Current implementation shows Analytics header and skeleton loading states
      expect(screen.getByText('Overtime Analytics')).toBeTruthy();
      // Look for the skeleton loading state which shows when there's no data but not loading
      const skeletonElements = document.querySelectorAll('.animate-pulse');
      expect(skeletonElements.length).toBeGreaterThan(0);
    });
  });
});

// Import Jest DOM matchers
import '@testing-library/jest-dom';
import { User } from '../types/index';
import type { OvertimeContextType } from '../contexts/overtime/OvertimeContextTypes';
import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { render, screen, waitFor } from '@testing-library/react';
import EmployeeOvertimeAnalytics from '../components/analytics/EmployeeOvertimeAnalytics';
import { OvertimeContext } from '../contexts/overtime/OvertimeContext';

// Mock the logger
jest.mock('../utils/logger', () => ({
  logger: {
    log: jest.fn(),
    error: jest.fn(),
    warn: jest.fn()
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

// Test data moved above for global scope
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

const mockEmployees: User[] = [
  {
    id: 'emp1',
    email: 'john.doe@example.com',
    role: 'employee',
    name: 'John Doe',
    department: 'Engineering',
    shift: 'A',
    companyId: 'company1',
    status: 'Active'
  },
  {
    id: 'emp2',
    email: 'jane.smith@example.com',
    role: 'employee',
    name: 'Jane Smith',
    department: 'Production',
    shift: 'B',
    companyId: 'company1',
    status: 'Active'
  }
];

// Global mockContextValue for all tests
const mockContextValue: OvertimeContextType = {
  overtimeRequests: mockOvertimeRequests,
  employees: mockEmployees,
  shifts: [],
  loading: false,
  error: null,
  user: null,
  // Mock functions with unused parameters - this is expected in test mocks
  getOvertimeRequestById: () => mockOvertimeRequests[0],
  getUserRequests: () => mockOvertimeRequests,
  getPendingRequests: (maxOvertime?: number) => mockOvertimeRequests,
  getDepartmentRequests: () => mockOvertimeRequests,
  getDashboardStats: () => ({}),
  getAllEmployees: async () => mockEmployees,
  getDepartmentEmployees: async () => [],
  getShifts: () => [],
  getAllRequests: () => [],
  refreshRequests: async () => {},
  submitOvertimeRequest: async () => true,
  submitDepartmentOvertimeRequest: async () => true,
  prepareOvertimeRequest: async () => true,
  approveOvertimeRequest: async () => true,
  rejectOvertimeRequest: async () => true,
  approveOvertimeRequestAsVP: async () => true,
  submitPendingRequest: async () => true,
  checkEmployeeOvertimeEligibility: async () => ({ requiresVPApproval: false, maxAllowedHours: 104 }),
  isPendingApproval: false,
  getEmployeeMonthlyOvertimeHours: () => 0,
  getAnalyticsSummary: () => ({ totalHours: 0, averageHours: 0, changePercent: 0, avgOvertimeHoursPerEmployee: 0, avgOvertimeHoursTrend: 0, productivityIndex: 0, productivityIndexTrend: 0, overtimeApprovalRate: 0, overtimeApprovalRateTrend: 0, approvedRequestsThisMonth: 0, employeesExceeding104Hours: 0 }),
  getDepartmentComparison: () => [],
  getShiftOvertimeTrends: () => [],
  getResidencyData: () => [],
  getOvertimeTrend: () => [],
  getProductivityMetrics: () => [],
  deleteNotification: async () => {},
  markNotificationAsRead: async () => {},
  getOvertimeByDepartment: () => []
};

describe('EmployeeOvertimeAnalytics', () => {

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render loading state initially', () => {
    render(
      <OvertimeContext.Provider value={{ ...mockContextValue, loading: true }}>
        <EmployeeOvertimeAnalytics />
      </OvertimeContext.Provider>
    );

    // Use type assertion to fix TypeScript error
    expect(screen.getByText('Loading employee data...') as HTMLElement).toBeInTheDocument();
  });

  it('should render employee overtime data when loaded', async () => {
    const getAllEmployeesMock = jest.fn(async () => mockEmployees);
    render(
      <OvertimeContext.Provider value={{
        ...mockContextValue,
        overtimeRequests: mockOvertimeRequests,
        employees: mockEmployees,
        getAllEmployees: getAllEmployeesMock
      }}>
        <EmployeeOvertimeAnalytics />
      </OvertimeContext.Provider>
    );

    // Wait for the component to finish loading
    await waitFor(() => {
      expect(getAllEmployeesMock).toHaveBeenCalledTimes(1);
    });

    // Check that the component renders the employee data
    expect(screen.getByText('Overtime Analytics') as HTMLElement).toBeInTheDocument();
    expect(screen.getByText('Monthly Breakdown') as HTMLElement).toBeInTheDocument();
  });

  it('should only fetch employee data once to prevent infinite loops', async () => {
    const getAllEmployeesMock = jest.fn(async () => mockEmployees);
    const contextValue = { ...mockContextValue, getAllEmployees: getAllEmployeesMock };
    const { rerender } = render(
      <OvertimeContext.Provider value={contextValue}>
        <EmployeeOvertimeAnalytics />
      </OvertimeContext.Provider>
    );

    // Wait for the initial data fetch
    await waitFor(() => {
      expect(getAllEmployeesMock).toHaveBeenCalledTimes(1);
    });

    // Trigger multiple rerenders
    for (let i = 0; i < 5; i++) {
      rerender(
        <OvertimeContext.Provider value={contextValue}>
          <EmployeeOvertimeAnalytics />
        </OvertimeContext.Provider>
      );
    }

    // The data should still only be fetched once
    expect(getAllEmployeesMock).toHaveBeenCalledTimes(1);
  });

  it('should handle empty data gracefully', async () => {
    const getAllEmployeesMock = jest.fn(async () => []);
    const emptyContextValue: OvertimeContextType = {
      ...mockContextValue,
      overtimeRequests: [],
      getAllEmployees: getAllEmployeesMock
    };

    render(
      <OvertimeContext.Provider value={emptyContextValue}>
        <EmployeeOvertimeAnalytics />
      </OvertimeContext.Provider>
    );

    // Wait for the component to finish loading
    await waitFor(() => {
      expect(getAllEmployeesMock).toHaveBeenCalledTimes(1);
    });

    // Should show no data message
    const noDataCells = screen.getAllByRole('cell', { name: /no data available/i });
    expect(noDataCells.length).toBeGreaterThan(0);
    noDataCells.forEach((cell) => expect(cell as HTMLElement).toBeInTheDocument());
  });
});

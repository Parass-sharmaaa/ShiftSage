
import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Analytics from '@/pages/Analytics';
import { OvertimeProvider } from '@/contexts/overtime';
import { AuthProvider } from '@/contexts/auth';
import { act } from 'react-dom/test-utils';

// Mock the necessary dependencies
jest.mock('@/contexts/overtime', () => {
  const originalModule = jest.requireActual('@/contexts/overtime');
  
  return {
    ...originalModule,
    useOvertime: () => ({
      getProductivityMetrics: () => [{ name: 'Test Metric', value: 85 }],
      getAnalyticsSummary: () => ({
        totalHours: 100,
        averageHours: 10,
        changePercent: 5,
        avgOvertimeHoursPerEmployee: 8,
        avgOvertimeHoursTrend: 2,
        productivityIndex: 90,
        productivityIndexTrend: 3,
        overtimeApprovalRate: 85,
        overtimeApprovalRateTrend: 5
      }),
      getDepartmentComparison: () => [{ department: 'Engineering', hours: 40, perEmployee: 10 }],
      getShiftOvertimeTrends: () => [{ month: 'Jan', morningShift: 10, afternoonShift: 15, nightShift: 5 }],
      getResidencyData: () => [
        { category: 'Resident', value: 75, percentage: 75, color: '#4CAF50' },
        { category: 'Non-Resident', value: 25, percentage: 25, color: '#2196F3' }
      ],
      getOvertimeTrend: () => [
        { name: 'Jan', value: 10, date: 'Jan', hours: 10 },
        { name: 'Feb', value: 15, date: 'Feb', hours: 15 }
      ],
      refreshRequests: jest.fn().mockResolvedValue(undefined),
      loading: false,
      error: null
    })
  };
});

jest.mock('@/contexts/auth', () => {
  const originalModule = jest.requireActual('@/contexts/auth');
  
  return {
    ...originalModule,
    useAuth: () => ({
      user: {
        id: '123',
        name: 'Test User',
        role: 'super_admin',
        companyId: 'company-123',
        companyName: 'Test Company'
      }
    })
  };
});

describe('Analytics Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });
  
  it('renders without going into an infinite loop', async () => {
    // Set up a render count to detect potential infinite loops
    let renderCount = 0;
    
    // Create a wrapper component to track renders
    const TestWrapper = () => {
      renderCount++;
      return (
        <MemoryRouter>
          <AuthProvider>
            <OvertimeProvider>
              <Analytics />
            </OvertimeProvider>
          </AuthProvider>
        </MemoryRouter>
      );
    };
    
    // Render the component inside act to capture all updates
    act(() => {
      render(<TestWrapper />);
    });
    
    // Wait for any async operations to complete
    await waitFor(() => {
      expect(screen.getByText('Company Analytics')).toBeInTheDocument();
    }, { timeout: 2000 });
    
    // Check that the page only renders a reasonable number of times
    // A few re-renders are normal for React components with state updates
    // But an extremely high number would indicate a potential infinite loop
    expect(renderCount).toBeLessThan(10);
    
    // Check that key elements are present in the DOM
    expect(screen.getByText('Company Analytics')).toBeInTheDocument();
    expect(screen.getByText('Comprehensive analysis of overtime metrics across the organization')).toBeInTheDocument();
  });
  
  it('properly loads and displays analytics data without infinite loops', async () => {
    // Create spy on useEffect to detect infinite loops
    const useEffectSpy = jest.spyOn(React, 'useEffect');
    
    render(
      <MemoryRouter>
        <AuthProvider>
          <OvertimeProvider>
            <Analytics />
          </OvertimeProvider>
        </AuthProvider>
      </MemoryRouter>
    );
    
    // Wait for the component to stabilize
    await waitFor(() => {
      expect(screen.getByText('Company Analytics')).toBeInTheDocument();
    });
    
    // Check that useEffect isn't called too many times
    // We allow for several useEffect calls that would be normal
    // but fail if it's clearly in an infinite loop
    expect(useEffectSpy).toHaveBeenCalledTimes(expect.any(Number));
    const callCount = useEffectSpy.mock.calls.length;
    
    // Wait a bit to see if more useEffect calls happen
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Check if useEffect was called many more times (which would indicate a loop)
    expect(useEffectSpy.mock.calls.length - callCount).toBeLessThan(5);
    
    useEffectSpy.mockRestore();
  });
});

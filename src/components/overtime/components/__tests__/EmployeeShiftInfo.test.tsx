import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { EmployeeShiftInfo } from '../EmployeeShiftInfo';
import { useEmployeeShiftData } from '@/hooks/useEmployeeShiftData';
import { DayTimeDeduction } from '@/types';
import { DayNumber } from '@/types/enums';

// Mock the hooks
jest.mock('@/hooks/useEmployeeShiftData', () => ({
  useEmployeeShiftData: jest.fn()
}));

// Mock the ShiftInfoTable component
jest.mock('../ShiftInfoTable', () => ({
  __esModule: true,
  default: ({ shiftData, otDate, showNoWorkingHoursMessage }: any) => (
    <div data-testid="shift-info-table">
      <div data-testid="shift-name">{shiftData.name}</div>
      <div data-testid="ot-date">{otDate}</div>
      <div data-testid="show-message">{showNoWorkingHoursMessage.toString()}</div>
      <div data-testid="deduction-count">{shiftData.day_time_deduction.length}</div>
    </div>
  )
}));

// Mock the EmployeeShiftSkeleton component
jest.mock('@/components/ui/SkeletonLoader', () => ({
  EmployeeShiftSkeleton: () => <div data-testid="shift-skeleton">Loading...</div>
}));

describe('EmployeeShiftInfo', () => {
  const mockUseEmployeeShiftData = useEmployeeShiftData as jest.MockedFunction<typeof useEmployeeShiftData>;
  
  const mockShiftData = {
    shifts: {
      id: 'shift-1',
      name: 'Day Shift',
      code: 'DAY',
      day_time_deduction: [
        {
          day: DayNumber.SUNDAY,
          start_time: '09:00',
          end_time: '17:00',
          break_hrs: 1
        },
        {
          day: DayNumber.MONDAY,
          start_time: '09:00',
          end_time: '17:00',
          break_hrs: 1
        }
      ] as DayTimeDeduction[],
      in_working_hours: true
    }
  };

  const mockProps = {
    employeeId: 'emp-1',
    employeeName: 'John Doe',
    otDate: '2024-01-01',
    className: 'test-class'
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders nothing when no employee is selected', () => {
    // Mock the hook to return a valid React Query result when employeeId is null
    mockUseEmployeeShiftData.mockReturnValue({
      data: undefined,
      isLoading: false,
      error: null,
      isError: false,
      isSuccess: false,
      isFetching: false,
      refetch: jest.fn(),
      status: 'idle'
    } as any);

    const { container } = render(<EmployeeShiftInfo employeeId={null} />);
    expect(container.firstChild).toBeNull();
  });

  it('shows loading skeleton when data is loading', () => {
    mockUseEmployeeShiftData.mockReturnValue({
      data: undefined,
      isLoading: true,
      error: null
    } as any);

    render(<EmployeeShiftInfo {...mockProps} />);
    expect(screen.getByTestId('shift-skeleton')).toBeInTheDocument();
  });

  it('shows error message when there is an error', () => {
    mockUseEmployeeShiftData.mockReturnValue({
      data: undefined,
      isLoading: false,
      error: new Error('Failed to fetch')
    } as any);

    render(<EmployeeShiftInfo {...mockProps} />);
    expect(screen.getByText('Failed to load shift information')).toBeInTheDocument();
  });

  it('shows error message when no shift data is found', () => {
    mockUseEmployeeShiftData.mockReturnValue({
      data: undefined,
      isLoading: false,
      error: null
    } as any);

    render(<EmployeeShiftInfo {...mockProps} />);
    expect(screen.getByText('No active shift assignment found')).toBeInTheDocument();
  });

  it('shows error message when no active shift assignment is found', () => {
    mockUseEmployeeShiftData.mockReturnValue({
      data: { shifts: null },
      isLoading: false,
      error: null
    } as any);

    render(<EmployeeShiftInfo {...mockProps} />);
    expect(screen.getByText('No active shift assignment found for this employee')).toBeInTheDocument();
  });

  it('renders ShiftInfoTable when shift data is available', () => {
    mockUseEmployeeShiftData.mockReturnValue({
      data: mockShiftData,
      isLoading: false,
      error: null
    } as any);

    render(<EmployeeShiftInfo {...mockProps} />);
    
    expect(screen.getByTestId('shift-info-table')).toBeInTheDocument();
    expect(screen.getByTestId('shift-name')).toHaveTextContent('Day Shift');
    expect(screen.getByTestId('ot-date')).toHaveTextContent('2024-01-01');
    expect(screen.getByTestId('deduction-count')).toHaveTextContent('2');
  });

  it('applies custom className', () => {
    mockUseEmployeeShiftData.mockReturnValue({
      data: mockShiftData,
      isLoading: false,
      error: null
    } as any);

    const { container } = render(<EmployeeShiftInfo {...mockProps} className="custom-class" />);
    expect(container.firstChild).toHaveClass('custom-class');
  });

  it('calls onShiftSelectionNeeded when shift selection is needed', async () => {
    const mockOnShiftSelectionNeeded = jest.fn();
    
    mockUseEmployeeShiftData.mockReturnValue({
      data: { shifts: null },
      isLoading: false,
      error: null
    } as any);

    render(
      <EmployeeShiftInfo 
        {...mockProps} 
        onShiftSelectionNeeded={mockOnShiftSelectionNeeded}
      />
    );

    await waitFor(() => {
      expect(mockOnShiftSelectionNeeded).toHaveBeenCalledWith(true);
    });
  });

  it('calls onShiftDataLoaded when data is loaded', async () => {
    const mockOnShiftDataLoaded = jest.fn();
    
    mockUseEmployeeShiftData.mockReturnValue({
      data: mockShiftData,
      isLoading: false,
      error: null
    } as any);

    render(
      <EmployeeShiftInfo 
        {...mockProps} 
        onShiftDataLoaded={mockOnShiftDataLoaded}
      />
    );

    await waitFor(() => {
      expect(mockOnShiftDataLoaded).toHaveBeenCalledWith(true);
    });
  });

  it('handles invalid day_time_deduction data gracefully', () => {
    const invalidShiftData = {
      shifts: {
        id: 'shift-1',
        name: 'Invalid Shift',
        code: 'INVALID',
        day_time_deduction: [
          { invalid: 'data' }
        ],
        in_working_hours: true
      }
    };

    mockUseEmployeeShiftData.mockReturnValue({
      data: invalidShiftData,
      isLoading: false,
      error: null
    } as any);

    render(<EmployeeShiftInfo {...mockProps} />);
    
    // Should still render the table but with empty deduction array
    expect(screen.getByTestId('shift-info-table')).toBeInTheDocument();
    expect(screen.getByTestId('deduction-count')).toHaveTextContent('0');
  });

  it('handles missing day_time_deduction property', () => {
    const incompleteShiftData = {
      shifts: {
        id: 'shift-1',
        name: 'Incomplete Shift',
        code: 'INCOMPLETE',
        in_working_hours: true
      }
    };

    mockUseEmployeeShiftData.mockReturnValue({
      data: incompleteShiftData,
      isLoading: false,
      error: null
    } as any);

    render(<EmployeeShiftInfo {...mockProps} />);
    
    // Should still render the table but with empty deduction array
    expect(screen.getByTestId('shift-info-table')).toBeInTheDocument();
    expect(screen.getByTestId('deduction-count')).toHaveTextContent('0');
  });

  it('calls onShiftSelectionNeeded with false when shift data exists', async () => {
    const mockOnShiftSelectionNeeded = jest.fn();
    
    mockUseEmployeeShiftData.mockReturnValue({
      data: mockShiftData,
      isLoading: false,
      error: null
    } as any);

    render(
      <EmployeeShiftInfo 
        {...mockProps} 
        onShiftSelectionNeeded={mockOnShiftSelectionNeeded}
      />
    );

    await waitFor(() => {
      expect(mockOnShiftSelectionNeeded).toHaveBeenCalledWith(false);
    });
  });

  it('does not call callbacks when employeeId is null', () => {
    const mockOnShiftSelectionNeeded = jest.fn();
    const mockOnShiftDataLoaded = jest.fn();
    
    // Mock the hook to return a valid React Query result when employeeId is null
    mockUseEmployeeShiftData.mockReturnValue({
      data: undefined,
      isLoading: false,
      error: null,
      isError: false,
      isSuccess: false,
      isFetching: false,
      refetch: jest.fn(),
      status: 'idle'
    } as any);

    render(
      <EmployeeShiftInfo 
        employeeId={null}
        onShiftSelectionNeeded={mockOnShiftSelectionNeeded}
        onShiftDataLoaded={mockOnShiftDataLoaded}
      />
    );

    expect(mockOnShiftSelectionNeeded).not.toHaveBeenCalled();
    expect(mockOnShiftDataLoaded).not.toHaveBeenCalled();
  });
});

/// <reference types="jest" />

import '@testing-library/jest-dom';
// @jest-environment jsdom
import React from 'react';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { OvertimeForm } from '../OvertimeForm';
import { useOvertimeForm } from '../hooks/useOvertimeForm';
import { createMockUser } from '@/test/testHelpers';
import { EmployeeStatus, ResidencyType } from '@/contexts/employees/EmployeesContext';
import { UserRole } from '@/types/enums';

// Mock the useOvertimeForm hook
jest.mock('../hooks/useOvertimeForm', () => ({
  useOvertimeForm: jest.fn()
}));

// Mock the JustificationInput component to avoid React Query issues
jest.mock('../form/JustificationInput', () => ({
  JustificationInput: ({ onJustificationChange }: { onJustificationChange?: (value: string) => void; onCustomReasonData?: unknown; onReasonModeChange?: unknown }) => (
    <div data-testid="justification-input">
      <input
        type="text"
        placeholder="Justification"
        onChange={(e) => onJustificationChange?.(e.target.value)}
        data-testid="justification-input-field"
      />
    </div>
  )
}));

// Create a test query client
const createTestQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: { retry: false },
  },
});

// Wrapper component for tests
const TestWrapper = ({ children }: { children: React.ReactNode }) => {
  const queryClient = createTestQueryClient();
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

describe('OvertimeForm', () => {
  const mockUser = createMockUser();
  
  const mockUseOvertimeForm = {
    user: mockUser,
    employees: [{ 
      id: 'emp1', 
      name: 'Employee 1', 
      email: 'emp1@test.com', 
      firstName: 'Employee', 
      lastName: '1', 
      role: UserRole.EMPLOYEE, 
      department: 'Engineering', 
      position: 'Developer',
      shift: 'Morning',
      status: EmployeeStatus.ACTIVE,
      residency: ResidencyType.RESIDENT,
      isActive: true 
    }],
    shifts: [{ 
      id: 'shift1', 
      name: 'Day Shift', 
      startTime: '09:00', 
      endTime: '17:00',
      start_time: '09:00',
      end_time: '17:00'
    }],
    selectedEmployeeId: '',
    selectedEmployeeName: '',
    date: '',
    selectedShift: '',
    hours: '',
    setHours: jest.fn(),
    justification: '',
    isLoading: false,
    requiresSuperAdminApproval: false,
    showVpApprovalDialog: false,
    vpApprovalMessage: '',
    handleEmployeeSelect: jest.fn(),
    handleShiftSelect: jest.fn(),
    handleDateChange: jest.fn(),
    handleJustificationChange: jest.fn(),
    handleSubmit: jest.fn(),
    handleCancel: jest.fn(),
    handleVpApprovalContinue: jest.fn(),
    setShowVpApprovalDialog: jest.fn(),
    startTime: '09:00',
    endTime: '17:00',
    handleTimeChange: jest.fn()
  };
  
  beforeEach(() => {
    jest.clearAllMocks();
    (useOvertimeForm as jest.Mock).mockReturnValue(mockUseOvertimeForm);
  });
  
  test('renders form successfully', () => {
    render(
      <TestWrapper>
        <OvertimeForm />
      </TestWrapper>
    );
    
    expect(useOvertimeForm).toHaveBeenCalledWith({ onRequestSubmitted: undefined });
    
    // Basic render test - check for submit button
    const submitButton = screen.getByRole('button', { name: /submit/i });
    expect(submitButton).toBeTruthy();
  });
  
  test('renders form in dialog mode', () => {
    const onRequestSubmitted = jest.fn();
    render(
      <TestWrapper>
        <OvertimeForm onRequestSubmitted={onRequestSubmitted} />
      </TestWrapper>
    );
    
    expect(useOvertimeForm).toHaveBeenCalledWith({ onRequestSubmitted });
    
    // Check that form renders when in dialog mode
    const submitButton = screen.getByRole('button', { name: /submit/i });
    expect(submitButton).toBeTruthy();
  });
  
  test('renders approval dialog when needed', () => {
    (useOvertimeForm as jest.Mock).mockReturnValue({
      ...mockUseOvertimeForm,
      showVpApprovalDialog: true,
      vpApprovalMessage: 'Approval needed'
    });
    
    render(
      <TestWrapper>
        <OvertimeForm onRequestSubmitted={() => {}} />
      </TestWrapper>
    );
    
    // Dialog should be visible with message
    expect(screen.getByText(/approval needed/i)).toBeTruthy();
  });
});

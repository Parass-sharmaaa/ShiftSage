/// <reference types="jest" />
// Mock the logger first, before any imports
jest.mock('@/lib/logger');

// Mock the useOvertimeForm hook
jest.mock('../hooks/useOvertimeForm', () => ({
  useOvertimeForm: jest.fn()
}));

import '@testing-library/jest-dom';
// @jest-environment jsdom
import React from 'react';
import { render, screen } from '@testing-library/react';
import { OvertimeForm } from '../OvertimeForm';
import { useOvertimeForm } from '../hooks/useOvertimeForm';
import { createMockUser } from '@/test/testHelpers';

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
      role: 'employee', 
      department: 'Engineering', 
      position: 'Developer',
      shift: 'Morning',
      status: 'Active',
      residency: 'Local',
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
    render(<OvertimeForm />);
    
    expect(useOvertimeForm).toHaveBeenCalledWith({ onRequestSubmitted: undefined });
    
    // Basic render test - check for submit button
    const submitButton = screen.getByRole('button', { name: /submit/i });
    expect(submitButton).toBeTruthy();
  });
  
  test('renders form in dialog mode', () => {
    const onRequestSubmitted = jest.fn();
    render(<OvertimeForm onRequestSubmitted={onRequestSubmitted} />);
    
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
    
    render(<OvertimeForm onRequestSubmitted={() => {}} />);
    
    // Dialog should be visible with message
    expect(screen.getByText(/approval needed/i)).toBeTruthy();
  });
});

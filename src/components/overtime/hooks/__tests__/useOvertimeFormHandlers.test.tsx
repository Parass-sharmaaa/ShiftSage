
import { renderHook, act } from '@testing-library/react';
import { useOvertimeFormHandlers } from '../useOvertimeFormHandlers';
import { useOvertime } from '@/contexts/OvertimeContext';
import { useNavigate } from 'react-router-dom';
import { createMockUser, createMockShifts } from '@/test/testHelpers';

// Mock the useOvertime hook and useNavigate
jest.mock('@/contexts/OvertimeContext', () => ({
  useOvertime: jest.fn()
}));

jest.mock('react-router-dom', () => ({
  useNavigate: jest.fn()
}));

// Mock the individual handler hooks
jest.mock('../overtime-handlers/useEmployeeHandlers', () => ({
  useEmployeeHandlers: jest.fn().mockReturnValue({
    handleEmployeeSelect: jest.fn(),
    handleShiftSelect: jest.fn()
  })
}));

jest.mock('../overtime-handlers/useFormInputHandlers', () => ({
  useFormInputHandlers: jest.fn().mockReturnValue({
    handleDateChange: jest.fn(),
    handleTimeChange: jest.fn(),
    handleJustificationChange: jest.fn()
  })
}));

jest.mock('../overtime-handlers/useNavigationHandlers', () => ({
  useNavigationHandlers: jest.fn().mockReturnValue({
    handleCancel: jest.fn(),
    handleSuccessNavigation: jest.fn()
  })
}));

jest.mock('../overtime-handlers/useSubmissionHandlers', () => ({
  useSubmissionHandlers: jest.fn().mockReturnValue({
    handleSubmit: jest.fn(),
    handleVpApprovalContinue: jest.fn()
  })
}));

describe('useOvertimeFormHandlers', () => {
  const mockNavigate = jest.fn();
  const mockSubmitOvertimeRequest = jest.fn().mockResolvedValue(true);
  const mockSubmitDepartmentOvertimeRequest = jest.fn().mockResolvedValue(true);
  const mockCheckEmployeeOvertimeEligibility = jest.fn().mockReturnValue({ eligible: true });
  
  beforeEach(() => {
    jest.clearAllMocks();
    
    (useNavigate as jest.Mock).mockReturnValue(mockNavigate);
    (useOvertime as jest.Mock).mockReturnValue({
      submitOvertimeRequest: mockSubmitOvertimeRequest,
      submitDepartmentOvertimeRequest: mockSubmitDepartmentOvertimeRequest,
      checkEmployeeOvertimeEligibility: mockCheckEmployeeOvertimeEligibility
    });
  });
  
  test('useOvertimeFormHandlers returns all handler functions', () => {
    const { result } = renderHook(() => useOvertimeFormHandlers({
      user: createMockUser({ role: 'department_head' }),
      selectedEmployeeId: '',
      setSelectedEmployeeId: jest.fn(),
      selectedEmployeeName: '',
      setSelectedEmployeeName: jest.fn(),
      selectedShift: '',
      setSelectedShift: jest.fn(),
      date: '',
      setDate: jest.fn(),
      hours: '',
      setHours: jest.fn(),
      startTime: '09:00',
      setStartTime: jest.fn(),
      endTime: '17:00',
      setEndTime: jest.fn(),
      justification: '',
      setJustification: jest.fn(),
      setIsLoading: jest.fn(),
      shifts: [],
      setShowVpApprovalDialog: jest.fn(),
      setVpApprovalMessage: jest.fn(),
      onRequestSubmitted: undefined
    }));
    
    // Verify all handler functions are present
    expect(result.current.handleEmployeeSelect).toBeDefined();
    expect(result.current.handleShiftSelect).toBeDefined();
    expect(result.current.handleDateChange).toBeDefined();
    expect(result.current.handleTimeChange).toBeDefined();
    expect(result.current.handleJustificationChange).toBeDefined();
    expect(result.current.handleSubmit).toBeDefined();
    expect(result.current.handleCancel).toBeDefined();
    expect(result.current.handleVpApprovalContinue).toBeDefined();
  });
});

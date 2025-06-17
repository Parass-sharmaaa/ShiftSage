import { renderHook } from '@testing-library/react';
import { useOvertimeFormHandlers } from '../useOvertimeFormHandlers';
import { useOvertime } from '@/contexts/overtime/useOvertime';
import { useNavigate } from 'react-router-dom';
import { createMockUserProfile } from '@/tests/helpers/testUtils';

// Mock the useOvertime hook and useNavigate
jest.mock('@/contexts/overtime/useOvertime', () => ({
  useOvertime: jest.fn()
}));

jest.mock('react-router-dom', () => ({
  useNavigate: jest.fn()
}));

// Mock the individual services and dependencies
jest.mock('@/services/overtimeService', () => ({
  fetchEmployeeActiveShiftTimes: jest.fn().mockResolvedValue({
    start_time: '09:00',
    end_time: '17:00'
  })
}));

jest.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: jest.fn().mockReturnValue({
      select: jest.fn().mockReturnValue({
        eq: jest.fn().mockReturnValue({
          single: jest.fn().mockResolvedValue({
            data: { employee_name: 'Test Employee' }
          })
        })
      })
    })
  }
}));

jest.mock('sonner', () => ({
  toast: {
    error: jest.fn(),
    success: jest.fn()
  }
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
      user: createMockUserProfile('department_head'),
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
      onRequestSubmitted: undefined,
      resetForm: jest.fn(),
      setCustomReasonData: jest.fn(),
      setIsCustomReason: jest.fn()
    }));
    
    // Verify all handler functions are present
    expect(result.current.handleEmployeeSelect).toBeDefined();
    expect(result.current.handleShiftSelect).toBeDefined();
    expect(result.current.handleDateChange).toBeDefined();
    expect(result.current.handleTimeChange).toBeDefined();
    expect(result.current.handleJustificationChange).toBeDefined();
    expect(result.current.handleCustomReasonData).toBeDefined();
    expect(result.current.handleReasonModeChange).toBeDefined();
    expect(result.current.handleSubmit).toBeDefined();
    expect(result.current.handleCancel).toBeDefined();
  });
});

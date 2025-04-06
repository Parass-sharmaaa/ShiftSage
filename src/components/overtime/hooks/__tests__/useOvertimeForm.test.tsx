
import { renderHook } from '@testing-library/react';
import { useOvertimeForm } from '../useOvertimeForm';
import { useOvertimeFormState } from '../useOvertimeFormState';
import { useOvertimeFormHandlers } from '../useOvertimeFormHandlers';
import { useOvertimeFormEffects } from '../useOvertimeFormEffects';
import { useAuth } from '@/contexts/AuthContext';
import { createMockUser } from '@/test/testHelpers';

// Mock the imported hooks
jest.mock('../useOvertimeFormState', () => ({
  useOvertimeFormState: jest.fn()
}));

jest.mock('../useOvertimeFormHandlers', () => ({
  useOvertimeFormHandlers: jest.fn()
}));

jest.mock('../useOvertimeFormEffects', () => ({
  useOvertimeFormEffects: jest.fn()
}));

jest.mock('@/contexts/AuthContext', () => ({
  useAuth: jest.fn()
}));

describe('useOvertimeForm', () => {
  const mockUser = createMockUser();
  const mockState = {
    isLoading: false,
    selectedEmployeeId: '',
    selectedEmployeeName: '',
    date: '',
    selectedShift: '',
    hours: '',
    startTime: '09:00',      // Added missing property
    endTime: '17:00',        // Added missing property
    justification: '',
    employees: [],
    shifts: [],
    showVpApprovalDialog: false,
    vpApprovalMessage: '',
    requiresSuperAdminApproval: false,
    setIsLoading: jest.fn(),
    setSelectedEmployeeId: jest.fn(),
    setSelectedEmployeeName: jest.fn(),
    setDate: jest.fn(),
    setSelectedShift: jest.fn(),
    setHours: jest.fn(),
    setStartTime: jest.fn(),  // Added missing property
    setEndTime: jest.fn(),    // Added missing property
    setJustification: jest.fn(),
    setEmployees: jest.fn(),
    setShifts: jest.fn(),
    setShowVpApprovalDialog: jest.fn(),
    setVpApprovalMessage: jest.fn(),
    setRequiresSuperAdminApproval: jest.fn()
  };
  const mockHandlers = {
    handleEmployeeSelect: jest.fn(),
    handleShiftSelect: jest.fn(),
    handleDateChange: jest.fn(),
    handleJustificationChange: jest.fn(),
    handleSubmit: jest.fn(),
    handleCancel: jest.fn(),
    handleVpApprovalContinue: jest.fn(),
    handleTimeChange: jest.fn() // Added missing handler
  };
  
  beforeEach(() => {
    jest.clearAllMocks();
    
    (useAuth as jest.Mock).mockReturnValue({ user: mockUser });
    (useOvertimeFormState as jest.Mock).mockReturnValue(mockState);
    (useOvertimeFormHandlers as jest.Mock).mockReturnValue(mockHandlers);
    (useOvertimeFormEffects as jest.Mock).mockImplementation(() => {});
  });
  
  test('should return combined state and handlers', () => {
    const onRequestSubmitted = jest.fn();
    
    const { result } = renderHook(() => useOvertimeForm({ onRequestSubmitted }));
    
    // Check if useOvertimeFormState was called
    expect(useOvertimeFormState).toHaveBeenCalled();
    
    // Check if useOvertimeFormEffects was called with correct props
    expect(useOvertimeFormEffects).toHaveBeenCalledWith({
      user: mockUser,
      selectedEmployeeId: mockState.selectedEmployeeId,
      selectedShift: mockState.selectedShift,
      hours: mockState.hours,
      shifts: mockState.shifts,
      startTime: mockState.startTime,       // Include these in the check
      endTime: mockState.endTime,           // Include these in the check
      setEmployees: mockState.setEmployees,
      setShifts: mockState.setShifts,
      setHours: mockState.setHours,
      setRequiresSuperAdminApproval: mockState.setRequiresSuperAdminApproval
    });
    
    // Check if useOvertimeFormHandlers was called with correct props
    expect(useOvertimeFormHandlers).toHaveBeenCalledWith({
      user: mockUser,
      selectedEmployeeId: mockState.selectedEmployeeId,
      setSelectedEmployeeId: mockState.setSelectedEmployeeId,
      selectedEmployeeName: mockState.selectedEmployeeName,
      setSelectedEmployeeName: mockState.setSelectedEmployeeName,
      selectedShift: mockState.selectedShift,
      setSelectedShift: mockState.setSelectedShift,
      date: mockState.date,
      setDate: mockState.setDate,
      hours: mockState.hours,
      setHours: mockState.setHours,
      startTime: mockState.startTime,       // Include these in the call check
      setStartTime: mockState.setStartTime, // Include these in the call check
      endTime: mockState.endTime,           // Include these in the call check
      setEndTime: mockState.setEndTime,     // Include these in the call check
      justification: mockState.justification,
      setJustification: mockState.setJustification,
      setIsLoading: mockState.setIsLoading,
      shifts: mockState.shifts,
      setShowVpApprovalDialog: mockState.setShowVpApprovalDialog,
      setVpApprovalMessage: mockState.setVpApprovalMessage,
      onRequestSubmitted
    });
    
    // Check if the result includes all required properties
    expect(result.current).toEqual({
      user: mockUser,
      employees: mockState.employees,
      shifts: mockState.shifts,
      selectedEmployeeId: mockState.selectedEmployeeId,
      selectedEmployeeName: mockState.selectedEmployeeName,
      date: mockState.date,
      selectedShift: mockState.selectedShift,
      hours: mockState.hours,
      startTime: mockState.startTime,       // Include in result check
      endTime: mockState.endTime,           // Include in result check
      setHours: mockState.setHours,
      justification: mockState.justification,
      isLoading: mockState.isLoading,
      requiresSuperAdminApproval: mockState.requiresSuperAdminApproval,
      showVpApprovalDialog: mockState.showVpApprovalDialog,
      vpApprovalMessage: mockState.vpApprovalMessage,
      handleEmployeeSelect: mockHandlers.handleEmployeeSelect,
      handleShiftSelect: mockHandlers.handleShiftSelect,
      handleDateChange: mockHandlers.handleDateChange,
      handleJustificationChange: mockHandlers.handleJustificationChange,
      handleSubmit: mockHandlers.handleSubmit,
      handleCancel: mockHandlers.handleCancel,
      handleVpApprovalContinue: mockHandlers.handleVpApprovalContinue,
      handleTimeChange: mockHandlers.handleTimeChange, // Include new handler
      setShowVpApprovalDialog: mockState.setShowVpApprovalDialog
    });
  });
});

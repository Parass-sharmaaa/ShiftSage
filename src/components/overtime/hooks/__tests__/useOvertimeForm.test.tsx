import { renderHook } from '@testing-library/react';
import { useOvertimeForm } from '../useOvertimeForm';
import { useOvertimeFormState } from '../useOvertimeFormState';
import { useOvertimeFormHandlers } from '../useOvertimeFormHandlers';
import { useOvertimeFormEffects } from '../useOvertimeFormEffects';
import { useAuth } from '@/contexts/auth/useAuth';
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

const mockUser = createMockUser();
jest.mock('@/contexts/auth/useAuth', () => ({
  useAuth: jest.fn(() => ({ user: mockUser }))
}));

describe('useOvertimeForm', () => {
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
    customReasonData: null,
    isCustomReason: false,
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
    setRequiresSuperAdminApproval: jest.fn(),
    setCustomReasonData: jest.fn(),
    setIsCustomReason: jest.fn(),
    resetForm: jest.fn()
  };
  const mockHandlers = {
    handleEmployeeSelect: jest.fn(),
    handleShiftSelect: jest.fn(),
    handleDateChange: jest.fn(),
    handleJustificationChange: jest.fn(),
    handleCustomReasonData: jest.fn(),
    handleReasonModeChange: jest.fn(),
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
      user: {
        id: mockUser.id,
        name: mockUser.name,
        email: mockUser.email,
        role: mockUser.role,
        department: mockUser.department,
        position: mockUser.position,
        shift: mockUser.shift,
        status: mockUser.status,
        residency: mockUser.residency,
        companyId: mockUser.companyId,
        companyName: mockUser.companyName
      },
      selectedEmployeeId: mockState.selectedEmployeeId,
      selectedShift: mockState.selectedShift,
      hours: mockState.hours,
      shifts: mockState.shifts,
      startTime: mockState.startTime,
      endTime: mockState.endTime,
      setEmployees: expect.any(Function),
      setShifts: expect.any(Function),
      setHours: expect.any(Function),
      setRequiresSuperAdminApproval: expect.any(Function)
    });
    
    // Check if useOvertimeFormHandlers was called
    expect(useOvertimeFormHandlers).toHaveBeenCalled();
    
    // Get the actual call arguments
    const actualHandlerProps = (useOvertimeFormHandlers as jest.Mock).mock.calls[0][0];
    
    // Check essential properties individually
    // Use toEqual instead of toBe for object comparison
    expect(actualHandlerProps.user).toEqual(expect.objectContaining({
      id: mockUser.id,
      name: mockUser.name,
      email: mockUser.email,
      role: mockUser.role,
      department: mockUser.department,
      position: mockUser.position,
      shift: mockUser.shift,
      status: mockUser.status,
      residency: mockUser.residency,
      companyId: mockUser.companyId,
      companyName: mockUser.companyName
    }));
    expect(actualHandlerProps.selectedEmployeeId).toBe(mockState.selectedEmployeeId);
    expect(actualHandlerProps.onRequestSubmitted).toBe(onRequestSubmitted);
    expect(actualHandlerProps.resetForm).toBe(mockState.resetForm);
    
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
      resetForm: mockState.resetForm,
      justification: mockState.justification,
      isLoading: mockState.isLoading,
      requiresSuperAdminApproval: mockState.requiresSuperAdminApproval,
      showVpApprovalDialog: mockState.showVpApprovalDialog,
      vpApprovalMessage: mockState.vpApprovalMessage,
      customReasonData: mockState.customReasonData,
      isCustomReason: mockState.isCustomReason,
      handleEmployeeSelect: mockHandlers.handleEmployeeSelect,
      handleShiftSelect: mockHandlers.handleShiftSelect,
      handleDateChange: mockHandlers.handleDateChange,
      handleJustificationChange: mockHandlers.handleJustificationChange,
      handleCustomReasonData: mockHandlers.handleCustomReasonData,
      handleReasonModeChange: mockHandlers.handleReasonModeChange,
      handleSubmit: mockHandlers.handleSubmit,
      handleCancel: mockHandlers.handleCancel,
      handleTimeChange: mockHandlers.handleTimeChange // Include new handler
    });
  });
});

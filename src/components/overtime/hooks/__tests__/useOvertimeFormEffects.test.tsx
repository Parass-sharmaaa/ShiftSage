
import { renderHook } from '@testing-library/react';
import { useOvertimeFormEffects } from '../useOvertimeFormEffects';
import { useOvertime } from '@/contexts/OvertimeContext';
import { createMockUser, createMockEmployees, createMockShifts } from '@/test/testHelpers';

// Mock the useOvertime hook
jest.mock('@/contexts/OvertimeContext', () => ({
  useOvertime: jest.fn()
}));

describe('useOvertimeFormEffects', () => {
  const mockDepartmentEmployees = createMockEmployees();
  const mockAllEmployees = createMockEmployees();
  const mockShifts = createMockShifts();
  
  const mockGetDepartmentEmployees = jest.fn().mockReturnValue(mockDepartmentEmployees);
  const mockGetAllEmployees = jest.fn().mockReturnValue(mockAllEmployees);
  const mockGetShifts = jest.fn().mockReturnValue(mockShifts);
  const mockCheckEmployeeOvertimeEligibility = jest.fn().mockReturnValue({ requiresVPApproval: false });
  
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Mock the useOvertime implementation
    (useOvertime as jest.Mock).mockReturnValue({
      getDepartmentEmployees: mockGetDepartmentEmployees,
      getAllEmployees: mockGetAllEmployees,
      getShifts: mockGetShifts,
      checkEmployeeOvertimeEligibility: mockCheckEmployeeOvertimeEligibility
    });
  });
  
  test('should load department employees when user is department head', () => {
    const setEmployees = jest.fn();
    const setShifts = jest.fn();
    const setHours = jest.fn();
    const setRequiresSuperAdminApproval = jest.fn();
    
    const user = createMockUser({ 
      role: 'department_head', 
      department: 'eng' 
    });
    
    renderHook(() => useOvertimeFormEffects({
      user,
      selectedEmployeeId: '',
      selectedShift: '',
      hours: '',
      shifts: mockShifts,
      startTime: '09:00',  // Added missing property
      endTime: '17:00',    // Added missing property
      setEmployees,
      setShifts,
      setHours,
      setRequiresSuperAdminApproval
    }));
    
    expect(mockGetDepartmentEmployees).toHaveBeenCalledWith('eng');
    expect(setEmployees).toHaveBeenCalledWith(mockDepartmentEmployees);
    expect(mockGetShifts).toHaveBeenCalled();
    expect(setShifts).toHaveBeenCalledWith(mockShifts);
  });
  
  test('should load all employees when user is not department head', () => {
    const setEmployees = jest.fn();
    const setShifts = jest.fn();
    const setHours = jest.fn();
    const setRequiresSuperAdminApproval = jest.fn();
    
    const user = createMockUser({ 
      role: 'employee', 
      department: 'eng' 
    });
    
    renderHook(() => useOvertimeFormEffects({
      user,
      selectedEmployeeId: '',
      selectedShift: '',
      hours: '',
      shifts: mockShifts,
      startTime: '09:00',  // Added missing property
      endTime: '17:00',    // Added missing property
      setEmployees,
      setShifts,
      setHours,
      setRequiresSuperAdminApproval
    }));
    
    expect(mockGetAllEmployees).toHaveBeenCalled();
    expect(setEmployees).toHaveBeenCalledWith(mockAllEmployees);
    expect(mockGetShifts).toHaveBeenCalled();
    expect(setShifts).toHaveBeenCalledWith(mockShifts);
  });
  
  test('should update hours when shift changes', () => {
    const setEmployees = jest.fn();
    const setShifts = jest.fn();
    const setHours = jest.fn();
    const setRequiresSuperAdminApproval = jest.fn();
    
    const user = createMockUser({ 
      role: 'employee', 
      department: 'eng' 
    });
    
    renderHook(() => useOvertimeFormEffects({
      user,
      selectedEmployeeId: '',
      selectedShift: 'shift-1',
      hours: '',
      shifts: mockShifts,
      startTime: '09:00',  // Added missing property
      endTime: '17:00',    // Added missing property
      setEmployees,
      setShifts,
      setHours,
      setRequiresSuperAdminApproval
    }));
    
    expect(setHours).toHaveBeenCalledWith('8');
  });

  test('should calculate hours when start and end times change', () => {
    const setEmployees = jest.fn();
    const setShifts = jest.fn();
    const setHours = jest.fn();
    const setRequiresSuperAdminApproval = jest.fn();
    
    const user = createMockUser({ 
      role: 'employee', 
      department: 'eng' 
    });
    
    renderHook(() => useOvertimeFormEffects({
      user,
      selectedEmployeeId: '',
      selectedShift: '',
      hours: '',
      shifts: mockShifts,
      startTime: '08:00',
      endTime: '16:00',
      setEmployees,
      setShifts,
      setHours,
      setRequiresSuperAdminApproval
    }));
    
    // The effect should calculate 8 hours difference between 08:00 and 16:00
    expect(setHours).toHaveBeenCalledWith('8.0');
  });
});

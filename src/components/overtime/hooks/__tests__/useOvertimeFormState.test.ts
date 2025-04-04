
import { renderHook, act } from '@testing-library/react';
import { useOvertimeFormState } from '../useOvertimeFormState';

describe('useOvertimeFormState', () => {
  test('should initialize with default values', () => {
    const { result } = renderHook(() => useOvertimeFormState());
    
    expect(result.current.isLoading).toBe(false);
    expect(result.current.selectedEmployeeId).toBe("");
    expect(result.current.selectedEmployeeName).toBe("");
    expect(result.current.date).toBe("");
    expect(result.current.selectedShift).toBe("");
    expect(result.current.hours).toBe("");
    expect(result.current.justification).toBe("");
    expect(result.current.employees).toEqual([]);
    expect(result.current.shifts).toEqual([]);
    expect(result.current.showVpApprovalDialog).toBe(false);
    expect(result.current.vpApprovalMessage).toBe("");
    expect(result.current.requiresSuperAdminApproval).toBe(false);
  });

  test('should update state values correctly', () => {
    const { result } = renderHook(() => useOvertimeFormState());
    
    act(() => {
      result.current.setIsLoading(true);
      result.current.setSelectedEmployeeId('employee-123');
      result.current.setSelectedEmployeeName('John Doe');
      result.current.setDate('2025-05-01');
      result.current.setSelectedShift('shift-123');
      result.current.setHours('8');
      result.current.setJustification('Urgent production need');
      result.current.setShowVpApprovalDialog(true);
      result.current.setVpApprovalMessage('Approval needed');
      result.current.setRequiresSuperAdminApproval(true);
    });
    
    expect(result.current.isLoading).toBe(true);
    expect(result.current.selectedEmployeeId).toBe('employee-123');
    expect(result.current.selectedEmployeeName).toBe('John Doe');
    expect(result.current.date).toBe('2025-05-01');
    expect(result.current.selectedShift).toBe('shift-123');
    expect(result.current.hours).toBe('8');
    expect(result.current.justification).toBe('Urgent production need');
    expect(result.current.showVpApprovalDialog).toBe(true);
    expect(result.current.vpApprovalMessage).toBe('Approval needed');
    expect(result.current.requiresSuperAdminApproval).toBe(true);
  });
});

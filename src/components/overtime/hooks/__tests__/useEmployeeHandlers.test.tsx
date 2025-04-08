
import { renderHook, act } from '@testing-library/react';
import { useEmployeeHandlers } from '../overtime-handlers/useEmployeeHandlers';
import { createMockShifts } from '@/test/testHelpers';

describe('useEmployeeHandlers', () => {
  test('handleEmployeeSelect updates employee id and name', () => {
    const setSelectedEmployeeId = jest.fn();
    const setSelectedEmployeeName = jest.fn();
    const setSelectedShift = jest.fn();
    const setStartTime = jest.fn();
    const setEndTime = jest.fn();
    
    const { result } = renderHook(() => useEmployeeHandlers(
      setSelectedEmployeeId,
      setSelectedEmployeeName,
      [],
      setSelectedShift,
      setStartTime,
      setEndTime
    ));
    
    act(() => {
      result.current.handleEmployeeSelect('emp1', 'Employee 1');
    });
    
    expect(setSelectedEmployeeId).toHaveBeenCalledWith('emp1');
    expect(setSelectedEmployeeName).toHaveBeenCalledWith('Employee 1');
  });
  
  test('handleShiftSelect updates shift and time values', () => {
    const shifts = createMockShifts();
    const setSelectedEmployeeId = jest.fn();
    const setSelectedEmployeeName = jest.fn();
    const setSelectedShift = jest.fn();
    const setStartTime = jest.fn();
    const setEndTime = jest.fn();
    
    // Mock a shift with start and end times
    shifts[0] = {
      ...shifts[0],
      startTime: '08:00',
      endTime: '16:00'
    };
    
    const { result } = renderHook(() => useEmployeeHandlers(
      setSelectedEmployeeId,
      setSelectedEmployeeName,
      shifts,
      setSelectedShift,
      setStartTime,
      setEndTime
    ));
    
    act(() => {
      result.current.handleShiftSelect(shifts[0].id);
    });
    
    expect(setSelectedShift).toHaveBeenCalledWith(shifts[0].id);
    expect(setStartTime).toHaveBeenCalledWith('08:00');
    expect(setEndTime).toHaveBeenCalledWith('16:00');
  });
});

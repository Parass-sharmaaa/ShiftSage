import { renderHook, act } from '@testing-library/react';
import { useFormInputHandlers } from '../overtime-handlers/useFormInputHandlers';

describe('useFormInputHandlers', () => {
  test('handleDateChange updates date', () => {
    const setDate = jest.fn();
    const setStartTime = jest.fn();
    const setEndTime = jest.fn();
    const setJustification = jest.fn();
    const setCustomReasonData = jest.fn();
    const setIsCustomReason = jest.fn();
    
    const { result } = renderHook(() => useFormInputHandlers(
      setDate,
      setStartTime,
      setEndTime,
      setJustification,
      setCustomReasonData,
      setIsCustomReason
    ));
    
    act(() => {
      result.current.handleDateChange('2025-04-10');
    });
    
    expect(setDate).toHaveBeenCalledWith('2025-04-10');
  });
  
  test('handleTimeChange updates start time correctly', () => {
    const setDate = jest.fn();
    const setStartTime = jest.fn();
    const setEndTime = jest.fn();
    const setJustification = jest.fn();
    const setCustomReasonData = jest.fn();
    const setIsCustomReason = jest.fn();
    
    const { result } = renderHook(() => useFormInputHandlers(
      setDate,
      setStartTime,
      setEndTime,
      setJustification,
      setCustomReasonData,
      setIsCustomReason
    ));
    
    act(() => {
      result.current.handleTimeChange('startTime', '08:00');
    });
    
    expect(setStartTime).toHaveBeenCalledWith('08:00');
    expect(setEndTime).not.toHaveBeenCalled();
  });
  
  test('handleTimeChange updates end time correctly', () => {
    const setDate = jest.fn();
    const setStartTime = jest.fn();
    const setEndTime = jest.fn();
    const setJustification = jest.fn();
    const setCustomReasonData = jest.fn();
    const setIsCustomReason = jest.fn();
    
    const { result } = renderHook(() => useFormInputHandlers(
      setDate,
      setStartTime,
      setEndTime,
      setJustification,
      setCustomReasonData,
      setIsCustomReason
    ));
    
    act(() => {
      result.current.handleTimeChange('endTime', '16:00');
    });
    
    expect(setEndTime).toHaveBeenCalledWith('16:00');
    expect(setStartTime).not.toHaveBeenCalled();
  });
  
  test('handleJustificationChange updates justification', () => {
    const setDate = jest.fn();
    const setStartTime = jest.fn();
    const setEndTime = jest.fn();
    const setJustification = jest.fn();
    const setCustomReasonData = jest.fn();
    const setIsCustomReason = jest.fn();
    
    const { result } = renderHook(() => useFormInputHandlers(
      setDate,
      setStartTime,
      setEndTime,
      setJustification,
      setCustomReasonData,
      setIsCustomReason
    ));
    
    act(() => {
      result.current.handleJustificationChange('Working on project X');
    });
    
    expect(setJustification).toHaveBeenCalledWith('Working on project X');
  });
});


import { renderHook, act } from '@testing-library/react';
import { useNavigationHandlers } from '../overtime-handlers/useNavigationHandlers';
import { useNavigate } from 'react-router-dom';

// Mock useNavigate
jest.mock('react-router-dom', () => ({
  useNavigate: jest.fn()
}));

describe('useNavigationHandlers', () => {
  const mockNavigate = jest.fn();
  
  beforeEach(() => {
    jest.clearAllMocks();
    (useNavigate as jest.Mock).mockReturnValue(mockNavigate);
  });
  
  test('handleCancel navigates back when no callback is provided', () => {
    const { result } = renderHook(() => useNavigationHandlers());
    
    act(() => {
      result.current.handleCancel();
    });
    
    expect(mockNavigate).toHaveBeenCalledWith(-1);
  });
  
  test('handleCancel calls onRequestSubmitted when provided', () => {
    const onRequestSubmitted = jest.fn();
    
    const { result } = renderHook(() => useNavigationHandlers(onRequestSubmitted));
    
    act(() => {
      result.current.handleCancel();
    });
    
    expect(onRequestSubmitted).toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
  });
  
  test('handleSuccessNavigation navigates to /my-requests when no callback is provided', () => {
    const { result } = renderHook(() => useNavigationHandlers());
    
    act(() => {
      result.current.handleSuccessNavigation();
    });
    
    expect(mockNavigate).toHaveBeenCalledWith('/my-requests');
  });
  
  test('handleSuccessNavigation calls onRequestSubmitted when provided', () => {
    const onRequestSubmitted = jest.fn();
    
    const { result } = renderHook(() => useNavigationHandlers(onRequestSubmitted));
    
    act(() => {
      result.current.handleSuccessNavigation();
    });
    
    expect(onRequestSubmitted).toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});

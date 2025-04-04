
import { renderHook, act } from '@testing-library/react'
import { useOvertimeFormHandlers } from '../useOvertimeFormHandlers'
import { useOvertime } from '@/contexts/OvertimeContext'
import { useNavigate } from 'react-router-dom'

// Mock the useOvertime hook and useNavigate
jest.mock('@/contexts/OvertimeContext', () => ({
  useOvertime: jest.fn()
}))

jest.mock('react-router-dom', () => ({
  useNavigate: jest.fn()
}))

describe('useOvertimeFormHandlers', () => {
  const mockNavigate = jest.fn()
  const mockSubmitOvertimeRequest = jest.fn().mockResolvedValue(true)
  const mockSubmitDepartmentOvertimeRequest = jest.fn().mockResolvedValue(true)
  const mockCheckEmployeeOvertimeEligibility = jest.fn().mockReturnValue({ eligible: true })
  
  beforeEach(() => {
    jest.clearAllMocks()
    
    ;(useNavigate as jest.Mock).mockReturnValue(mockNavigate)
    ;(useOvertime as jest.Mock).mockReturnValue({
      submitOvertimeRequest: mockSubmitOvertimeRequest,
      submitDepartmentOvertimeRequest: mockSubmitDepartmentOvertimeRequest,
      checkEmployeeOvertimeEligibility: mockCheckEmployeeOvertimeEligibility
    })
  })
  
  test('handleEmployeeSelect should update employee id and name', () => {
    const setSelectedEmployeeId = jest.fn()
    const setSelectedEmployeeName = jest.fn()
    
    const { result } = renderHook(() => useOvertimeFormHandlers({
      user: { id: 'user1', role: 'department_head' },
      selectedEmployeeId: '',
      setSelectedEmployeeId,
      selectedEmployeeName: '',
      setSelectedEmployeeName,
      selectedShift: '',
      setSelectedShift: jest.fn(),
      date: '',
      setDate: jest.fn(),
      hours: '',
      setHours: jest.fn(),
      justification: '',
      setJustification: jest.fn(),
      setIsLoading: jest.fn(),
      shifts: [],
      setShowVpApprovalDialog: jest.fn(),
      setVpApprovalMessage: jest.fn(),
      onRequestSubmitted: undefined
    }))
    
    act(() => {
      result.current.handleEmployeeSelect('emp1', 'Employee 1')
    })
    
    expect(setSelectedEmployeeId).toHaveBeenCalledWith('emp1')
    expect(setSelectedEmployeeName).toHaveBeenCalledWith('Employee 1')
  })
  
  test('handleSubmit should submit request for department head', async () => {
    const mockEvent = { preventDefault: jest.fn() } as unknown as React.FormEvent
    const setIsLoading = jest.fn()
    
    const user = { id: 'user1', role: 'department_head', department: 'eng' }
    const shifts = [{ id: 'shift1', startTime: '09:00', endTime: '17:00' }]
    
    const { result } = renderHook(() => useOvertimeFormHandlers({
      user,
      selectedEmployeeId: 'emp1',
      setSelectedEmployeeId: jest.fn(),
      selectedEmployeeName: 'Employee 1',
      setSelectedEmployeeName: jest.fn(),
      selectedShift: 'shift1',
      setSelectedShift: jest.fn(),
      date: '2025-05-01',
      setDate: jest.fn(),
      hours: '8',
      setHours: jest.fn(),
      justification: 'Urgent work',
      setJustification: jest.fn(),
      setIsLoading,
      shifts,
      setShowVpApprovalDialog: jest.fn(),
      setVpApprovalMessage: jest.fn(),
      onRequestSubmitted: undefined
    }))
    
    await act(async () => {
      await result.current.handleSubmit(mockEvent)
    })
    
    expect(mockEvent.preventDefault).toHaveBeenCalled()
    expect(setIsLoading).toHaveBeenCalledWith(true)
    expect(mockSubmitDepartmentOvertimeRequest).toHaveBeenCalledWith([{
      employeeId: 'emp1',
      employeeName: 'Employee 1',
      department: 'eng',
      date: '2025-05-01',
      startTime: '09:00',
      endTime: '17:00',
      hours: 8,
      justification: 'Urgent work',
      shiftId: 'shift1'
    }])
    expect(mockNavigate).toHaveBeenCalledWith('/my-requests')
    expect(setIsLoading).toHaveBeenCalledWith(false)
  })
  
  test('handleCancel should navigate back when no onRequestSubmitted is provided', () => {
    const { result } = renderHook(() => useOvertimeFormHandlers({
      user: { id: 'user1', role: 'employee' },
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
      justification: '',
      setJustification: jest.fn(),
      setIsLoading: jest.fn(),
      shifts: [],
      setShowVpApprovalDialog: jest.fn(),
      setVpApprovalMessage: jest.fn(),
      onRequestSubmitted: undefined
    }))
    
    act(() => {
      result.current.handleCancel()
    })
    
    expect(mockNavigate).toHaveBeenCalledWith(-1)
  })
  
  test('handleCancel should call onRequestSubmitted when provided', () => {
    const onRequestSubmitted = jest.fn()
    
    const { result } = renderHook(() => useOvertimeFormHandlers({
      user: { id: 'user1', role: 'employee' },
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
      justification: '',
      setJustification: jest.fn(),
      setIsLoading: jest.fn(),
      shifts: [],
      setShowVpApprovalDialog: jest.fn(),
      setVpApprovalMessage: jest.fn(),
      onRequestSubmitted
    }))
    
    act(() => {
      result.current.handleCancel()
    })
    
    expect(onRequestSubmitted).toHaveBeenCalled()
    expect(mockNavigate).not.toHaveBeenCalled()
  })
})

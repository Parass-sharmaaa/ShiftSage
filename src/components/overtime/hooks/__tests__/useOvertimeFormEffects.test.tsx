
import { renderHook } from '@testing-library/react'
import { useOvertimeFormEffects } from '../useOvertimeFormEffects'
import { useOvertime } from '@/contexts/OvertimeContext'

// Mock the useOvertime hook
jest.mock('@/contexts/OvertimeContext', () => ({
  useOvertime: jest.fn()
}))

describe('useOvertimeFormEffects', () => {
  const mockDepartmentEmployees = [{ id: 'emp1', name: 'Employee 1' }]
  const mockAllEmployees = [{ id: 'emp1', name: 'Employee 1' }, { id: 'emp2', name: 'Employee 2' }]
  const mockShifts = [
    { id: 'shift1', startTime: '09:00', endTime: '17:00', name: 'Day Shift' }
  ]
  
  const mockGetDepartmentEmployees = jest.fn().mockReturnValue(mockDepartmentEmployees)
  const mockGetAllEmployees = jest.fn().mockReturnValue(mockAllEmployees)
  const mockGetShifts = jest.fn().mockReturnValue(mockShifts)
  const mockCheckEmployeeOvertimeEligibility = jest.fn().mockReturnValue({ requiresVPApproval: false })
  
  beforeEach(() => {
    jest.clearAllMocks()
    
    // Mock the useOvertime implementation
    ;(useOvertime as jest.Mock).mockReturnValue({
      getDepartmentEmployees: mockGetDepartmentEmployees,
      getAllEmployees: mockGetAllEmployees,
      getShifts: mockGetShifts,
      checkEmployeeOvertimeEligibility: mockCheckEmployeeOvertimeEligibility
    })
  })
  
  test('should load department employees when user is department head', () => {
    const setEmployees = jest.fn()
    const setShifts = jest.fn()
    const setHours = jest.fn()
    const setRequiresSuperAdminApproval = jest.fn()
    
    const user = { id: 'user1', role: 'department_head', department: 'eng' }
    
    renderHook(() => useOvertimeFormEffects({
      user,
      selectedEmployeeId: '',
      selectedShift: '',
      hours: '',
      shifts: mockShifts,
      setEmployees,
      setShifts,
      setHours,
      setRequiresSuperAdminApproval
    }))
    
    expect(mockGetDepartmentEmployees).toHaveBeenCalledWith('eng')
    expect(setEmployees).toHaveBeenCalledWith(mockDepartmentEmployees)
    expect(mockGetShifts).toHaveBeenCalled()
    expect(setShifts).toHaveBeenCalledWith(mockShifts)
  })
  
  test('should load all employees when user is not department head', () => {
    const setEmployees = jest.fn()
    const setShifts = jest.fn()
    const setHours = jest.fn()
    const setRequiresSuperAdminApproval = jest.fn()
    
    const user = { id: 'user1', role: 'employee', department: 'eng' }
    
    renderHook(() => useOvertimeFormEffects({
      user,
      selectedEmployeeId: '',
      selectedShift: '',
      hours: '',
      shifts: mockShifts,
      setEmployees,
      setShifts,
      setHours,
      setRequiresSuperAdminApproval
    }))
    
    expect(mockGetAllEmployees).toHaveBeenCalled()
    expect(setEmployees).toHaveBeenCalledWith(mockAllEmployees)
    expect(mockGetShifts).toHaveBeenCalled()
    expect(setShifts).toHaveBeenCalledWith(mockShifts)
  })
  
  test('should update hours when shift changes', () => {
    const setEmployees = jest.fn()
    const setShifts = jest.fn()
    const setHours = jest.fn()
    const setRequiresSuperAdminApproval = jest.fn()
    
    const user = { id: 'user1', role: 'employee', department: 'eng' }
    
    renderHook(() => useOvertimeFormEffects({
      user,
      selectedEmployeeId: '',
      selectedShift: 'shift1',
      hours: '',
      shifts: mockShifts,
      setEmployees,
      setShifts,
      setHours,
      setRequiresSuperAdminApproval
    }))
    
    expect(setHours).toHaveBeenCalledWith('8')
  })
})

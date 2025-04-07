
import { describe, test, expect } from 'vitest'
import { mapDbRequestToOvertimeRequest, mapDbShiftToShift, userProfileToUser } from './mappingUtils'

describe('mappingUtils', () => {
  test('should map database overtime request to app format', () => {
    const dbRequest = {
      id: '123',
      employee_id: 'emp123',
      employee_name: 'John Doe',
      department: 'Engineering',
      date: '2023-01-01',
      hours: 4,
      start_time: '09:00',
      end_time: '13:00',
      justification: 'Testing',
      status: 'pending',
      submitted_at: '2023-01-01T08:00:00Z',
      updated_at: null,
      approver_id: null,
      approver_name: null,
      approver_comment: null,
      vp_approval_required: false
    }
    
    const result = mapDbRequestToOvertimeRequest(dbRequest)
    
    expect(result).toEqual({
      id: '123',
      employee_id: 'emp123',
      employee_name: 'John Doe',
      employeeId: 'emp123',
      employeeName: 'John Doe',
      department: 'Engineering',
      date: '2023-01-01',
      hours: 4,
      start_time: '09:00',
      startTime: '09:00',
      end_time: '13:00',
      endTime: '13:00',
      justification: 'Testing',
      status: 'pending',
      submitted_at: '2023-01-01T08:00:00Z',
      submittedAt: '2023-01-01T08:00:00Z',
      updated_at: null,
      updatedAt: null,
      approver_id: null,
      approverId: null,
      approver_name: null,
      approverName: null,
      approver_comment: null,
      approverComment: null,
      vp_approval_required: false,
      vpApprovalRequired: false
    })
  })
  
  test('should map database shift to app shift', () => {
    const dbShift = {
      id: 'shift1',
      name: 'Morning',
      start_time: '08:00',
      end_time: '16:00',
      created_at: '2023-01-01T00:00:00Z',
      updated_at: '2023-01-01T00:00:00Z'
    }
    
    const result = mapDbShiftToShift(dbShift)
    
    expect(result).toEqual({
      id: 'shift1',
      name: 'Morning',
      start_time: '08:00',
      end_time: '16:00',
      startTime: '08:00',
      endTime: '16:00',
      created_at: '2023-01-01T00:00:00Z',
      updated_at: '2023-01-01T00:00:00Z'
    })
  })
  
  test('should convert user profile to user', () => {
    const profile = {
      id: 'user1',
      email: 'test@example.com',
      role: 'employee',
      name: 'Test User',
      firstName: 'Test',
      lastName: 'User',
      department: 'IT',
      position: 'Developer',
      avatar: 'avatar.jpg',
      isActive: true,
      createdAt: '2023-01-01T00:00:00Z',
      updatedAt: '2023-01-01T00:00:00Z',
      workerType: 'full-time',
      shift: 'morning'
    }
    
    const result = userProfileToUser(profile)
    
    expect(result).toEqual({
      id: 'user1',
      email: 'test@example.com',
      role: 'employee',
      name: 'Test User',
      firstName: 'Test',
      lastName: 'User',
      department: 'IT',
      position: 'Developer',
      avatar: 'avatar.jpg',
      isActive: true,
      workerType: 'full-time',
      shift: 'morning'
    })
  })
  
  test('should return null for null profile', () => {
    expect(userProfileToUser(null)).toBe(null)
  })
})

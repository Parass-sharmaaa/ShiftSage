import { User, OvertimeRequest } from '@/types'
import { checkOvertime104HourLimit } from './eligibilityUtils'

describe('checkOvertime104HourLimit', () => {
  const currentDate = new Date('2023-05-15T12:00:00Z')
  
  // Mock user data
  const user: User = {
    id: '1',
    name: 'John Doe',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    role: 'employee',
    department: 'Engineering',
    position: 'Developer'
  }
  
  // Case 1: No existing approved requests, below 104 hour limit
  test('returns false when under 104 hour limit', () => {
    // Test setup: no existing approved requests
    const approvedRequests: OvertimeRequest[] = []
    const requestedHours = 80
    
    // Expectations: should return requiresVPApproval: false
    const result = checkOvertime104HourLimit(user, approvedRequests, requestedHours, currentDate)
    expect(result.requiresVPApproval).toBe(false)
    expect(result.currentMonthHours).toBe(0)
    expect(result.totalHoursWithRequested).toBe(80)
    expect(result.maxAllowedHours).toBe(104)
  })
  
  // Case 2: Existing approved requests but still below 104 hour limit
  test('returns false when total hours below 104 hour limit', () => {
    // Test data: one approved request for 50 hours
    const approvedRequests: OvertimeRequest[] = [
      {
        id: '1',
        employeeId: '1',
        employeeName: 'John Doe',
        department: 'Engineering',
        date: '2023-05-10',
        hours: 50,
        justification: 'Project deadline',
        status: 'approved',
        submittedAt: '2023-05-01T00:00:00Z',
        updatedAt: '2023-05-02T00:00:00Z'
      }
    ]
    const requestedHours = 20
    
    // Expectations: current = 50, requested = 20, total = 70, below 104 limit
    const result = checkOvertime104HourLimit(user, approvedRequests, requestedHours, currentDate)
    expect(result.requiresVPApproval).toBe(false)
    expect(result.currentMonthHours).toBe(50)
    expect(result.totalHoursWithRequested).toBe(70)
    expect(result.maxAllowedHours).toBe(104)
  })
  
  // Case 3: Existing approved requests push over 104 limit
  test('returns true when total hours exceed 104 hour limit', () => {
    // Test data: existing approved requests for 90 hours total
    const approvedRequests: OvertimeRequest[] = [
      {
        id: '1',
        employeeId: '1',
        employeeName: 'John Doe',
        department: 'Engineering',
        date: '2023-05-10',
        hours: 40,
        justification: 'Project deadline',
        status: 'approved',
        submittedAt: '2023-05-01T00:00:00Z',
        updatedAt: '2023-05-02T00:00:00Z'
      },
      {
        id: '2',
        employeeId: '1',
        employeeName: 'John Doe',
        department: 'Engineering',
        date: '2023-05-12',
        hours: 50,
        justification: 'System migration',
        status: 'approved',
        submittedAt: '2023-05-03T00:00:00Z',
        updatedAt: '2023-05-04T00:00:00Z'
      }
    ]
    const requestedHours = 20
    
    // Expectations: current = 90, requested = 20, total = 110, over 104 limit
    const result = checkOvertime104HourLimit(user, approvedRequests, requestedHours, currentDate)
    expect(result.requiresVPApproval).toBe(true)
    expect(result.currentMonthHours).toBe(90)
    expect(result.totalHoursWithRequested).toBe(110)
    expect(result.maxAllowedHours).toBe(104)
  })
  
  // Case 4: Only count current month approvals
  test('only counts approvals from current month', () => {
    // Test data: approvals from different months
    const approvedRequests: OvertimeRequest[] = [
      // Current month: May 2023
      {
        id: '1',
        employeeId: '1',
        employeeName: 'John Doe',
        department: 'Engineering',
        date: '2023-05-10',
        hours: 40,
        justification: 'Project deadline',
        status: 'approved',
        submittedAt: '2023-05-01T00:00:00Z',
        updatedAt: '2023-05-02T00:00:00Z'
      },
      // Previous month: April 2023 - should be ignored
      {
        id: '2',
        employeeId: '1',
        employeeName: 'John Doe',
        department: 'Engineering',
        date: '2023-04-15',
        hours: 60,
        justification: 'System migration',
        status: 'approved',
        submittedAt: '2023-04-10T00:00:00Z',
        updatedAt: '2023-04-11T00:00:00Z'
      }
    ]
    const requestedHours = 50
    
    // Expectations: current month = 40, requested = 50, total = 90, below 104
    const result = checkOvertime104HourLimit(user, approvedRequests, requestedHours, currentDate)
    expect(result.requiresVPApproval).toBe(false)
    expect(result.currentMonthHours).toBe(40)
    expect(result.totalHoursWithRequested).toBe(90)
    expect(result.maxAllowedHours).toBe(104)
  })
  
  // Case 5: Request alone exceeds 104 hours
  test('returns true when request alone exceeds 104 hour limit', () => {
    // No existing approvals
    const approvedRequests: OvertimeRequest[] = []
    const requestedHours = 120
    
    // Expectations: massive overtime request requires VP approval
    const result = checkOvertime104HourLimit(user, approvedRequests, requestedHours, currentDate)
    expect(result.requiresVPApproval).toBe(true)
    expect(result.currentMonthHours).toBe(0)
    expect(result.totalHoursWithRequested).toBe(120)
    expect(result.maxAllowedHours).toBe(104)
  })
  
  // Case 6: Exactly at the 104 hour limit
  test('returns false when total hours exactly at 104 hour limit', () => {
    // Existing approval for 54 hours
    const approvedRequests: OvertimeRequest[] = [
      {
        id: '1',
        employeeId: '1',
        employeeName: 'John Doe',
        department: 'Engineering',
        date: '2023-05-10',
        hours: 54,
        justification: 'Project deadline',
        status: 'approved',
        submittedAt: '2023-05-01T00:00:00Z',
        updatedAt: '2023-05-02T00:00:00Z'
      }
    ]
    const requestedHours = 50
    
    // Expectations: current = 54, requested = 50, total = 104, exactly at limit
    const result = checkOvertime104HourLimit(user, approvedRequests, requestedHours, currentDate)
    expect(result.requiresVPApproval).toBe(false)
    expect(result.currentMonthHours).toBe(54)
    expect(result.totalHoursWithRequested).toBe(104)
    expect(result.maxAllowedHours).toBe(104)
  })
  
  // Case 7: Ignores pending and rejected requests
  test('ignores pending and rejected requests', () => {
    // Mix of approved, pending and rejected requests
    const approvedRequests: OvertimeRequest[] = [
      // Approved - counts
      {
        id: '1',
        employeeId: '1',
        employeeName: 'John Doe',
        department: 'Engineering',
        date: '2023-05-10',
        hours: 40,
        justification: 'Project deadline',
        status: 'approved',
        submittedAt: '2023-05-01T00:00:00Z',
        updatedAt: '2023-05-02T00:00:00Z'
      },
      // Pending - ignored
      {
        id: '2',
        employeeId: '1',
        employeeName: 'John Doe',
        department: 'Engineering',
        date: '2023-05-12',
        hours: 30,
        justification: 'System migration',
        status: 'pending',
        submittedAt: '2023-05-03T00:00:00Z',
        updatedAt: '2023-05-03T00:00:00Z'
      },
      // Rejected - ignored
      {
        id: '3',
        employeeId: '1',
        employeeName: 'John Doe',
        department: 'Engineering',
        date: '2023-05-15',
        hours: 25,
        justification: 'Database optimization',
        status: 'rejected',
        submittedAt: '2023-05-05T00:00:00Z',
        updatedAt: '2023-05-06T00:00:00Z'
      }
    ]
    const requestedHours = 70
    
    // Expectations: only count approved request (40), ignoring pending/rejected
    const result = checkOvertime104HourLimit(user, approvedRequests, requestedHours, currentDate)
    expect(result.requiresVPApproval).toBe(true)
    expect(result.currentMonthHours).toBe(40)
    expect(result.totalHoursWithRequested).toBe(110)
    expect(result.maxAllowedHours).toBe(104)
  })
  
  // Case 8: Request for future month doesn't include current month hours
  test('handles requests for future months separately', () => {
    // Existing approvals for current month (May 2023)
    const approvedRequests: OvertimeRequest[] = [
      {
        id: '1',
        employeeId: '1',
        employeeName: 'John Doe',
        department: 'Engineering',
        date: '2023-05-10',
        hours: 90,
        justification: 'Project deadline',
        status: 'approved',
        submittedAt: '2023-05-01T00:00:00Z',
        updatedAt: '2023-05-02T00:00:00Z'
      }
    ]
    
    // New request is for next month (June 2023)
    const futureDate = new Date('2023-06-15T12:00:00Z') 
    const requestedHours = 50
    
    // Create a new date object for the request date in June
    const requestDate = new Date('2023-06-10')
    
    // Expectations: Don't include May hours when calculating for June request
    const result = checkOvertime104HourLimit(
      user, 
      approvedRequests, 
      requestedHours, 
      futureDate,
      requestDate
    )
    expect(result.requiresVPApproval).toBe(false)
    expect(result.currentMonthHours).toBe(0) // No June hours yet
    expect(result.totalHoursWithRequested).toBe(50) 
    expect(result.maxAllowedHours).toBe(104)
  })
  
  // Case 9: Request for current month includes existing approvals
  test('includes existing approvals for the target month', () => {
    // A mix of current and future month approvals
    const approvedRequests: OvertimeRequest[] = [
      // Current month (May 2023)
      {
        id: '1',
        employeeId: '1',
        employeeName: 'John Doe',
        department: 'Engineering',
        date: '2023-05-10',
        hours: 40,
        justification: 'Project deadline',
        status: 'approved',
        submittedAt: '2023-05-01T00:00:00Z',
        updatedAt: '2023-05-02T00:00:00Z'
      },
      // Future month (June 2023)
      {
        id: '2',
        employeeId: '1',
        employeeName: 'John Doe',
        department: 'Engineering',
        date: '2023-06-15',
        hours: 60,
        justification: 'System migration',
        status: 'approved',
        submittedAt: '2023-05-20T00:00:00Z',
        updatedAt: '2023-05-21T00:00:00Z'
      }
    ]
    
    // New request for current month (May 2023)
    const requestedHours = 50
    
    // Expectations: Only include May hours (40) + new request (50)
    const result = checkOvertime104HourLimit(user, approvedRequests, requestedHours, currentDate)
    expect(result.requiresVPApproval).toBe(false)
    expect(result.currentMonthHours).toBe(40)
    expect(result.totalHoursWithRequested).toBe(90)
    expect(result.maxAllowedHours).toBe(104)
  })
  
  // Case 10: Different employees have separate hour tracking
  test('separates hour tracking for different employees', () => {
    // Approved requests for multiple employees
    const approvedRequests: OvertimeRequest[] = [
      // User 1 (John)
      {
        id: '1',
        employeeId: '1',
        employeeName: 'John Doe',
        department: 'Engineering',
        date: '2023-05-10',
        hours: 40,
        justification: 'Project deadline',
        status: 'approved',
        submittedAt: '2023-05-01T00:00:00Z',
        updatedAt: '2023-05-02T00:00:00Z'
      },
      // User 2 (Jane)
      {
        id: '2',
        employeeId: '2',
        employeeName: 'Jane Smith',
        department: 'Engineering',
        date: '2023-05-12',
        hours: 90,
        justification: 'System migration',
        status: 'approved',
        submittedAt: '2023-05-03T00:00:00Z',
        updatedAt: '2023-05-04T00:00:00Z'
      }
    ]
    
    const user2: User = {
      id: '2',
      name: 'Jane Smith',
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane@example.com',
      role: 'employee',
      department: 'Engineering',
      position: 'Developer'
    }
    
    // Checking for User 2 (Jane)
    const requestedHours = 50
    
    // Expectations: Only Jane's current hours (90) + new request (50)
    const resultJane = checkOvertime104HourLimit(user2, approvedRequests, requestedHours, currentDate)
    expect(resultJane.requiresVPApproval).toBe(true)
    expect(resultJane.currentMonthHours).toBe(90)
    expect(resultJane.totalHoursWithRequested).toBe(140)
    expect(resultJane.maxAllowedHours).toBe(104)
    
    // Checking for User 1 (John)
    const resultJohn = checkOvertime104HourLimit(user, approvedRequests, requestedHours, currentDate)
    expect(resultJohn.requiresVPApproval).toBe(false)
    expect(resultJohn.currentMonthHours).toBe(40)
    expect(resultJohn.totalHoursWithRequested).toBe(90)
    expect(resultJohn.maxAllowedHours).toBe(104)
  })
  
  // Case 11: Handles pending VP approval
  test('identifies requests requiring VP approval', () => {
    // No existing approvals
    const approvedRequests: OvertimeRequest[] = []
    const requestedHours = 105
    
    // Expectations: requires VP approval due to 105 > 104
    const result = checkOvertime104HourLimit(user, approvedRequests, requestedHours, currentDate)
    expect(result.requiresVPApproval).toBe(true)
    expect(result.currentMonthHours).toBe(0)
    expect(result.totalHoursWithRequested).toBe(105)
    expect(result.maxAllowedHours).toBe(104)
  })
})

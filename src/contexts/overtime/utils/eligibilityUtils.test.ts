import { checkOvertimeMonthlyLimit } from './eligibilityUtils';
import { User, OvertimeRequest } from '@/types';
import { EmployeeStatus, ResidencyType } from '@/contexts/employees/EmployeesContext';
import { OvertimeStatus, UserRole } from '@/types/enums';

describe('checkOvertimeMonthlyLimit', () => {
  const currentDate = new Date('2023-05-15T12:00:00Z')
  
  // Mock user data
  const user: User = {
    id: '1',
    name: 'John Doe',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    role: UserRole.EMPLOYEE,
    department: 'Engineering',
    position: 'Developer',
    shift: 'Day',
    status: EmployeeStatus.ACTIVE,
    residency: ResidencyType.RESIDENT
  }
  
  // Helper function to create test OvertimeRequest objects with required snake_case properties
  const createTestRequest = (id: string, employeeId: string, date: string, hours: number, status: string = OvertimeStatus.APPROVED) => ({
    id,
    employeeId,
    employee_id: employeeId,
    employeeName: 'John Doe',
    employee_name: 'John Doe',
    department: 'Engineering',
    date,
    hours,
    startTime: '09:00',
    start_time: '09:00',
    endTime: '17:00',
    end_time: '17:00',
    justification: 'Project deadline',
    status,
    submittedAt: '2023-05-01T00:00:00Z',
    submitted_at: '2023-05-01T00:00:00Z',
    updatedAt: '2023-05-02T00:00:00Z',
    updated_at: '2023-05-02T00:00:00Z',
    approverId: null,
    approver_id: null,
    approverName: null,
    approver_name: null,
    approverComment: null,
    approver_comment: null,
    vpApprovalRequired: false,
    vp_approval_required: false
  });

  // Case 1: No existing approved requests, below 104 hour limit
  test('returns false when under 104 hour limit', async () => {
    // Test setup: no existing approved requests
    const approvedRequests: OvertimeRequest[] = []
    const requestedHours = 80
    
    // Expectations: should return requiresVPApproval: false
    const result = await checkOvertimeMonthlyLimit(user, approvedRequests, requestedHours, currentDate)
    expect(result.requiresVPApproval).toBe(false)
    expect(result.currentMonthHours).toBe(0)
    expect(result.totalHoursWithRequested).toBe(80)
    expect(result.maxAllowedHours).toBe(104)
  })
  
  // Case 2: Existing approved requests but still below 104 hour limit
  test('returns false when total hours below 104 hour limit', async () => {
    // Test data: one approved request for 50 hours
    const approvedRequests: OvertimeRequest[] = [
      createTestRequest('1', '1', '2023-05-10', 50)
    ]
    const requestedHours = 20
    
    // Expectations: current = 50, requested = 20, total = 70, below 104 limit
    const result = await checkOvertimeMonthlyLimit(user, approvedRequests, requestedHours, currentDate)
    expect(result.requiresVPApproval).toBe(false)
    expect(result.currentMonthHours).toBe(50)
    expect(result.totalHoursWithRequested).toBe(70)
    expect(result.maxAllowedHours).toBe(104)
  })
  
  // Case 3: Existing approved requests push over 104 limit
  test('returns true when total hours exceed 104 hour limit', async () => {
    // Test data: existing approved requests for 90 hours total
    const approvedRequests: OvertimeRequest[] = [
      createTestRequest('1', '1', '2023-05-10', 40),
      createTestRequest('2', '1', '2023-05-12', 50)
    ]
    const requestedHours = 20
    
    // Expectations: current = 90, requested = 20, total = 110, over 104 limit
    const result = await checkOvertimeMonthlyLimit(user, approvedRequests, requestedHours, currentDate)
    expect(result.requiresVPApproval).toBe(true)
    expect(result.currentMonthHours).toBe(90)
    expect(result.totalHoursWithRequested).toBe(110)
    expect(result.maxAllowedHours).toBe(104)
  })
  
  // Case 4: Only count current month approvals
  test('only counts approvals from current month', async () => {
    // Test data: approvals from different months
    const approvedRequests: OvertimeRequest[] = [
      // Current month: May 2023
      createTestRequest('1', '1', '2023-05-10', 40),
      // Previous month: April 2023 - should be ignored
      createTestRequest('2', '1', '2023-04-15', 60)
    ]
    const requestedHours = 50
    
    // Expectations: current month = 40, requested = 50, total = 90, below 104
    const result = await checkOvertimeMonthlyLimit(user, approvedRequests, requestedHours, currentDate)
    expect(result.requiresVPApproval).toBe(false)
    expect(result.currentMonthHours).toBe(40)
    expect(result.totalHoursWithRequested).toBe(90)
    expect(result.maxAllowedHours).toBe(104)
  })
  
  // Case 5: Request alone exceeds 104 hours
  test('returns true when request alone exceeds 104 hour limit', async () => {
    // No existing approvals
    const approvedRequests: OvertimeRequest[] = []
    const requestedHours = 120
    
    // Expectations: massive overtime request requires VP approval
    const result = await checkOvertimeMonthlyLimit(user, approvedRequests, requestedHours, currentDate)
    expect(result.requiresVPApproval).toBe(true)
    expect(result.currentMonthHours).toBe(0)
    expect(result.totalHoursWithRequested).toBe(120)
    expect(result.maxAllowedHours).toBe(104)
  })
  
  // Case 6: Exactly at the 104 hour limit
  test('returns false when total hours exactly at 104 hour limit', async () => {
    // Existing approval for 54 hours
    const approvedRequests: OvertimeRequest[] = [
      createTestRequest('1', '1', '2023-05-10', 54)
    ]
    const requestedHours = 50
    
    // Expectations: current = 54, requested = 50, total = 104, exactly at limit
    const result = await checkOvertimeMonthlyLimit(user, approvedRequests, requestedHours, currentDate)
    expect(result.requiresVPApproval).toBe(false)
    expect(result.currentMonthHours).toBe(54)
    expect(result.totalHoursWithRequested).toBe(104)
    expect(result.maxAllowedHours).toBe(104)
  })
  
  // Case 7: Ignores pending and rejected requests
  test('ignores pending and rejected requests', async () => {
    // Mix of approved, pending and rejected requests
    const approvedRequests: OvertimeRequest[] = [
      // Approved - counts
      createTestRequest('1', '1', '2023-05-10', 40),
      // Pending - ignored
      createTestRequest('2', '1', '2023-05-12', 30, OvertimeStatus.PENDING),
      // Rejected - ignored
      createTestRequest('3', '1', '2023-05-15', 25, OvertimeStatus.REJECTED)
    ]
    const requestedHours = 70
    
    // Expectations: only count approved request (40), ignoring pending/rejected
    const result = await checkOvertimeMonthlyLimit(user, approvedRequests, requestedHours, currentDate)
    expect(result.requiresVPApproval).toBe(true)
    expect(result.currentMonthHours).toBe(40)
    expect(result.totalHoursWithRequested).toBe(110)
    expect(result.maxAllowedHours).toBe(104)
  })
  
  // Case 8: Request for future month doesn't include current month hours
  test('handles requests for future months separately', async () => {
    // Existing approvals for current month (May 2023)
    const approvedRequests: OvertimeRequest[] = [
      createTestRequest('1', '1', '2023-05-10', 90)
    ]
    
    // New request is for next month (June 2023)
    const futureDate = new Date('2023-06-15T12:00:00Z') 
    const requestedHours = 50
    
    // Create a new date object for the request date in June
    const requestDate = new Date('2023-06-10')
    
    // Expectations: Don't include May hours when calculating for June request
    const result = await checkOvertimeMonthlyLimit(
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
  test('includes existing approvals for the target month', async () => {
    // A mix of current and future month approvals
    const approvedRequests: OvertimeRequest[] = [
      // Current month (May 2023)
      createTestRequest('1', '1', '2023-05-10', 40),
      // Future month (June 2023)
      createTestRequest('2', '1', '2023-06-15', 60)
    ]
    
    // New request for current month (May 2023)
    const requestedHours = 50
    
    // Expectations: Only include May hours (40) + new request (50)
    const result = await checkOvertimeMonthlyLimit(user, approvedRequests, requestedHours, currentDate)
    expect(result.requiresVPApproval).toBe(false)
    expect(result.currentMonthHours).toBe(40)
    expect(result.totalHoursWithRequested).toBe(90)
    expect(result.maxAllowedHours).toBe(104)
  })
  
  // Case 10: Different employees have separate hour tracking
  test('separates hour tracking for different employees', async () => {
    // Approved requests for multiple employees
    const approvedRequests: OvertimeRequest[] = [
      // User 1 (John)
      createTestRequest('1', '1', '2023-05-10', 40),
      // User 2 (Jane)
      createTestRequest('2', '2', '2023-05-12', 90)
    ]
    
    const user2: User = {
      id: '2',
      name: 'Jane Smith',
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane@example.com',
      role: UserRole.EMPLOYEE,
      department: 'Engineering',
      position: 'Developer',
      shift: 'Day',
      status: EmployeeStatus.ACTIVE,
      residency: ResidencyType.RESIDENT
    }
    
    // Checking for User 2 (Jane)
    const requestedHours = 50
    
    // Expectations: Only Jane's current hours (90) + new request (50)
    const resultJane = await checkOvertimeMonthlyLimit(user2, approvedRequests, requestedHours, currentDate)
    expect(resultJane.requiresVPApproval).toBe(true)
    expect(resultJane.currentMonthHours).toBe(90)
    expect(resultJane.totalHoursWithRequested).toBe(140)
    expect(resultJane.maxAllowedHours).toBe(104)
    
    // Checking for User 1 (John)
    const resultJohn = await checkOvertimeMonthlyLimit(user, approvedRequests, requestedHours, currentDate)
    expect(resultJohn.requiresVPApproval).toBe(false)
    expect(resultJohn.currentMonthHours).toBe(40)
    expect(resultJohn.totalHoursWithRequested).toBe(90)
    expect(resultJohn.maxAllowedHours).toBe(104)
  })
  
  // Case 11: Handles pending VP approval
  test('identifies requests requiring VP approval', async () => {
    // No existing approvals
    const approvedRequests: OvertimeRequest[] = []
    const requestedHours = 105
    
    // Expectations: requires VP approval due to 105 > 104
    const result = await checkOvertimeMonthlyLimit(user, approvedRequests, requestedHours, currentDate)
    expect(result.requiresVPApproval).toBe(true)
    expect(result.currentMonthHours).toBe(0)
    expect(result.totalHoursWithRequested).toBe(105)
    expect(result.maxAllowedHours).toBe(104)
  })
})

describe.skip('Overtime break deduction (Legacy - Moved to Database)', () => {
  it('should reduce the latest request by 0.75h if total reaches 8 hours or more', async () => {
    const requests = [
      { hours: 4, status: OvertimeStatus.APPROVED },
      { hours: 4, status: OvertimeStatus.PENDING },
    ];
    // Simulate logic: last request should be stored as 3.25
    const total = requests[0].hours + (requests[1].hours - 0.75);
    expect(total).toBe(7.25);
  });

  it('should allow more than 8 hours in a day with break deduction', async () => {
    const requests = [
      { hours: 4, status: OvertimeStatus.APPROVED },
      { hours: 4, status: OvertimeStatus.PENDING },
    ];
    // Try to add another 1 hour request
    const sum = requests[0].hours + requests[1].hours;
    expect(sum).toBe(8);
    // Should allow further requests with break deduction
    const additionalHours = 1;
    const breakDeduction = 0.75;
    const adjustedHours = Math.max(additionalHours - breakDeduction, 0);
    const newTotal = sum + adjustedHours;
    expect(newTotal).toBeCloseTo(8.25);
  });

  it('should sum both approved and pending requests', async () => {
    const requests = [
      { hours: 2, status: OvertimeStatus.APPROVED },
      { hours: 3, status: OvertimeStatus.PENDING },
      { hours: 2.25, status: OvertimeStatus.APPROVED },
    ];
    const sum = requests.reduce((acc, r) => acc + r.hours, 0);
    expect(sum).toBeCloseTo(7.25);
  });
});

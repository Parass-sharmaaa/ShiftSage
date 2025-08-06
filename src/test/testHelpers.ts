import { User, Shift } from '@/types';

// Create mock user data that matches the User interface
export const createMockUser = (overrides?: Partial<User>): User => ({
  id: 'user-1',
  email: 'test@example.com',
  name: 'Test User',
  firstName: 'Test',
  lastName: 'User',
  role: 'employee',
  department: 'Engineering',
  position: 'Software Developer',
  shift: 'Morning',
  status: 'Active',
  residency: 'Local',
  isActive: true,
  companyId: 'company-1',
  companyName: 'Test Company',
  ...overrides
});

// Create mock employee data that matches the User interface
export const createMockEmployee = (overrides?: Partial<User>): User => ({
  id: 'emp-1',
  email: 'employee@example.com',
  name: 'Test Employee',
  firstName: 'Test',
  lastName: 'Employee',
  role: 'employee',
  department: 'Engineering',
  position: 'Developer',
  shift: 'Morning',
  status: 'Active',
  residency: 'Local',
  isActive: true,
  ...overrides
});

// Create mock employees list
export const createMockEmployees = (): User[] => [
  createMockEmployee({ id: 'emp1', name: 'Employee 1' }),
  createMockEmployee({ id: 'emp2', name: 'Employee 2', department: 'Sales', position: 'Sales Rep' })
];

// Update the createMockShift function to ensure required properties are non-optional
export const createMockShift = (overrides?: Partial<Shift>): Shift => ({
  id: 'shift-1',
  name: 'Morning Shift',
  code: 'MS',
  valid_from: '2023-01-01',
  valid_to: null,
  start_time: '08:00',
  end_time: '16:00',
  startTime: '08:00',  
  endTime: '16:00',
  break_hrs: 1.0,
  applicable_days: [0, 1, 2, 3, 4, 5, 6], // Default to all days
  is_active: true,
  is_del: false,
  created_by: 'user-1',
  created_at: '2023-01-01T00:00:00Z',
  updated_by: null,
  updated_at: '2023-01-01T00:00:00Z',
  company_id: 'company-1',
  ...overrides
});

// Create mock shifts list
export const createMockShifts = (): Shift[] => [
  createMockShift(),
  createMockShift({ 
    id: 'shift-2', 
    name: 'Evening Shift',
    code: 'ES',
    startTime: '17:00', 
    endTime: '01:00',
    start_time: '17:00',
    end_time: '01:00'
  })
];

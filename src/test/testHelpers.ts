import { User, Shift } from '@/types';
import { EmployeeStatus, ResidencyType } from '@/contexts/employees/EmployeesContext';
import { UserRole } from '@/types/enums';

// Create mock user data that matches the User interface
export const createMockUser = (overrides?: Partial<User>): User => ({
  id: 'user-1',
  email: 'test@example.com',
  name: 'Test User',
  firstName: 'Test',
  lastName: 'User',
  role: UserRole.EMPLOYEE,
  department: 'Engineering',
  position: 'Software Developer',
  shift: 'Morning',
  status: EmployeeStatus.ACTIVE,
  residency: ResidencyType.RESIDENT,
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
  role: UserRole.EMPLOYEE,
  department: 'Engineering',
  position: 'Developer',
  shift: 'Morning',
  status: EmployeeStatus.ACTIVE,
  residency: ResidencyType.RESIDENT,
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
  day_time_deduction: [],
  is_active: true,
  is_del: false,
  created_by: 'user-1',
  created_at: '2023-01-01T00:00:00Z',
  updated_by: null,
  updated_at: '2023-01-01T00:00:00Z',
  company_id: 'company-1',
  in_working_hours: true,
  ...overrides
});

// Create mock shifts list
export const createMockShifts = (): Shift[] => [
  createMockShift(),
  createMockShift({ 
    id: 'shift-2', 
    name: 'Evening Shift',
    code: 'ES'
  })
];

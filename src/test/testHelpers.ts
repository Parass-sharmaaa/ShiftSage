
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
  isActive: true,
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
  isActive: true,
  ...overrides
});

// Create mock employees list
export const createMockEmployees = (): User[] => [
  createMockEmployee({ id: 'emp1', name: 'Employee 1' }),
  createMockEmployee({ id: 'emp2', name: 'Employee 2', department: 'Sales', position: 'Sales Rep' })
];

// Create mock shift data that matches the Shift interface
export const createMockShift = (overrides?: Partial<Shift>): Shift => ({
  id: 'shift-1',
  name: 'Morning Shift',
  startTime: '09:00',
  endTime: '17:00',
  ...overrides
});

// Create mock shifts list
export const createMockShifts = (): Shift[] => [
  createMockShift(),
  createMockShift({ 
    id: 'shift-2', 
    name: 'Evening Shift', 
    startTime: '17:00', 
    endTime: '01:00' 
  })
];

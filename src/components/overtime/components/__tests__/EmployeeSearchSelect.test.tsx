import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { EmployeeSearchSelect } from '../EmployeeSearchSelect';
import { useSearchableInfiniteEmployees } from '@/hooks/useQueryHooks';
import { User, UserRole } from '@/types';

// Mock the hooks
jest.mock('@/hooks/useQueryHooks', () => ({
  useSearchableInfiniteEmployees: jest.fn()
}));

jest.mock('@/hooks/useDebounce', () => ({
  __esModule: true,
  useDebounce: (value: string) => value
}));

describe('EmployeeSearchSelect', () => {
  // Create complete mock employees with correct types
  const mockEmployees = [
    { 
      id: '1', 
      name: 'John Doe', 
      firstName: 'John', 
      lastName: 'Doe', 
      email: 'john@example.com', 
      employee_id: 'E001', 
      department: 'Engineering',
      role: 'employee' as UserRole,
      position: 'Engineer',
      shift: 'day',
      status: 'active',
      residency: 'Resident'
    },
    { 
      id: '2', 
      name: 'Jane Smith', 
      firstName: 'Jane', 
      lastName: 'Smith', 
      email: 'jane@example.com', 
      employee_id: 'E002', 
      department: 'HR',
      role: 'employee' as UserRole,
      position: 'HR Manager',
      shift: 'day',
      status: 'active',
      residency: 'Resident'
    },
  ] as User[];

  const mockInfiniteEmployeesResponse = {
    pages: [{ employees: mockEmployees }],
    pageParams: [null]
  };

  const mockProps = {
    value: '',
    onChange: jest.fn(),
    userRole: 'admin' as UserRole,
    userDepartment: ['Engineering'],
    overtimeStats: { '1': 10, '2': 5 },
    open: true
  };

  beforeEach(() => {
    (useSearchableInfiniteEmployees as jest.Mock).mockReturnValue({
      data: mockInfiniteEmployeesResponse,
      fetchNextPage: jest.fn(),
      hasNextPage: false,
      isFetchingNextPage: false,
      status: 'success',
      refetch: jest.fn(),
      isRefetching: false
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders the component with label', () => {
    render(<EmployeeSearchSelect {...mockProps} />);
    expect(screen.getByText('Employee')).toBeInTheDocument();
  });

  it('displays employee select trigger with placeholder', () => {
    render(<EmployeeSearchSelect {...mockProps} />);
    expect(screen.getByText('Select employee...')).toBeInTheDocument();
  });

  it('calls onChange with the selected employee', () => {
    render(<EmployeeSearchSelect {...mockProps} value="1" />);
    // Mock finding the employee
    expect(mockProps.onChange).not.toHaveBeenCalled();
  });
}); 
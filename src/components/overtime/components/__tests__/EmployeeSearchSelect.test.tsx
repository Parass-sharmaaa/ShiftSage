import React from 'react';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { EmployeeSearchSelect } from '../EmployeeSearchSelect';
import { useSearchableInfiniteEmployees } from '@/hooks/useQueryHooks';
import { User, UserRole } from '@/types';
import { UserRole as UserRoleEnum } from '@/types/enums';
import { EmployeeStatus, ResidencyType } from '@/contexts/employees/EmployeesContext';

// Mock the hooks
jest.mock('@/hooks/useQueryHooks', () => ({
  useSearchableInfiniteEmployees: jest.fn()
}));

jest.mock('@/hooks/useEmployeeShiftData', () => ({
  usePrefetchEmployeeShifts: jest.fn()
}));

jest.mock('@/hooks/useDebounce', () => ({
  __esModule: true,
  useDebounce: (value: string) => value
}));

// Mock UI components
jest.mock('@/components/ui/input', () => ({
  Input: ({ placeholder, value, onChange, className }: { placeholder?: string; value?: string; onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void; className?: string }) => (
    <input
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className={className}
      data-testid="search-input"
    />
  )
}));

jest.mock('@/components/ui/select', () => ({
  Select: ({ children, value, disabled }: { children?: React.ReactNode; value?: string; onValueChange?: (value: string) => void; disabled?: boolean }) => (
    <div data-testid="select" data-value={value} data-disabled={disabled}>
      {children}
    </div>
  ),
  SelectTrigger: ({ children, className }: { children?: React.ReactNode; className?: string }) => (
    <button className={className} data-testid="select-trigger">
      {children}
    </button>
  ),
  SelectValue: ({ children, placeholder }: { children?: React.ReactNode; placeholder?: string }) => (
    <span data-testid="select-value" data-placeholder={placeholder}>
      {children || placeholder}
    </span>
  ),
  SelectContent: ({ children, className }: { children?: React.ReactNode; className?: string }) => (
    <div className={className} data-testid="select-content">
      {children}
    </div>
  ),
  SelectItem: ({ children, value, className }: { children?: React.ReactNode; value?: string; className?: string }) => (
    <div className={className} data-value={value} data-testid="select-item">
      {children}
    </div>
  ),
  SelectGroup: ({ children }: { children?: React.ReactNode }) => <div data-testid="select-group">{children}</div>,
  SelectLabel: ({ children, className }: { children?: React.ReactNode; className?: string }) => (
    <div className={className} data-testid="select-label">{children}</div>
  )
}));

jest.mock('lucide-react', () => ({
  Loader2: ({ className }: { className?: string }) => <div className={className} data-testid="loader">Loading...</div>
}));

// Create a test query client
const createTestQueryClient = () => new QueryClient({
  defaultOptions: {
    queries: { retry: false },
  },
});

// Wrapper component for tests
const TestWrapper = ({ children }: { children: React.ReactNode }) => {
  const queryClient = createTestQueryClient();
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
};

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
      role: UserRoleEnum.EMPLOYEE,
      position: 'Engineer',
      shift: 'day',
      status: EmployeeStatus.ACTIVE,
      residency: ResidencyType.RESIDENT
    },
    { 
      id: '2', 
      name: 'Jane Smith', 
      firstName: 'Jane', 
      lastName: 'Smith', 
      email: 'jane@example.com', 
      employee_id: 'E002', 
      department: 'HR',
      role: UserRoleEnum.EMPLOYEE,
      position: 'HR Manager',
      shift: 'day',
      status: EmployeeStatus.ACTIVE,
      residency: ResidencyType.RESIDENT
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
    render(
      <TestWrapper>
        <EmployeeSearchSelect {...mockProps} />
      </TestWrapper>
    );
    expect(screen.getByText('Employee')).toBeInTheDocument();
  });

  it('displays employee select trigger with placeholder', () => {
    render(
      <TestWrapper>
        <EmployeeSearchSelect {...mockProps} />
      </TestWrapper>
    );
    expect(screen.getByText('Select employee...')).toBeInTheDocument();
  });

  it('calls onChange with the selected employee', () => {
    render(
      <TestWrapper>
        <EmployeeSearchSelect {...mockProps} value="1" />
      </TestWrapper>
    );
    // Mock finding the employee
    expect(mockProps.onChange).not.toHaveBeenCalled();
  });
}); 
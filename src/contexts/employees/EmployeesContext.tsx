import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '@/types';
import { useAuth } from '@/contexts/auth/useAuth';
import { toast } from 'sonner';
import { logger } from '@/utils/logger';
import { useInfiniteEmployees } from '@/hooks/useQueryHooks';

interface EmployeesContextType {
  employees: User[];
  isLoading: boolean;
  error: string | null;
  refreshEmployees: () => void;
  getEmployeeById: (id: string) => User | undefined;
  getEmployeesByDepartment: (department: string) => User[];
  totalCount: number;
  fetchNextPage: () => void;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
}

const EmployeesContext = createContext<EmployeesContextType | undefined>(undefined);

export function EmployeesProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [pageSize] = useState(50); // Default page size
  
  // Determine if we should fetch based on user role
  const shouldFetch = !!user && ['plant_manager', 'hr', 'super_admin'].includes(user.role);
  
  // Use React Query's infinite query for optimized data fetching with pagination
  const { 
    data, 
    isLoading, 
    error: queryError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage
  } = useInfiniteEmployees({
    pageSize,
    ...(shouldFetch ? {} : { enabled: false })
  });
  
  // Extract employees and total count from query data
  const employees = data?.pages ? data.pages.flatMap(page => page.employees) : [];
  const totalCount = data?.pages?.[0]?.totalCount || 0;
  const error = queryError ? (queryError as Error).message : null;
  
  // Log employee data for debugging
  useEffect(() => {
    if (employees.length > 0) {
      logger.log(`[EmployeesContext] Using ${employees.length} employees from React Query`);
      console.log('Sample employees:', employees.slice(0, 3));
    }
  }, [employees]);
  
  // Function to refresh employees data
  const refreshEmployees = () => {
    refetch();
  };

  // Function to get an employee by ID
  const getEmployeeById = (id: string) => {
    return employees.find(emp => emp.id === id);
  };

  // Function to get employees by department
  const getEmployeesByDepartment = (department: string) => {
    return employees.filter(emp => emp.department === department);
  };

  return (
    <EmployeesContext.Provider
      value={{
        employees,
        isLoading,
        error,
        refreshEmployees,
        getEmployeeById,
        getEmployeesByDepartment,
        totalCount,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage
      }}
    >
      {children}
    </EmployeesContext.Provider>
  );
}

// Custom hook to use the employees context
export function useEmployees() {
  const context = useContext(EmployeesContext);
  
  if (context === undefined) {
    throw new Error('useEmployees must be used within an EmployeesProvider');
  }
  
  return context;
}

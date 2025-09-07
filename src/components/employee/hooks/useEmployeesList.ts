import { useState, useCallback } from "react"
import { toast } from "sonner";
import { UserRole, User } from "@/types";
import { UserRole as UserRoleEnum } from "@/types/enums";
import { useAuth } from "@/contexts/auth"
import { EmployeeStatus, ResidencyType, WorkerType } from '@/contexts/employees/EmployeesContext';

import { useEmployees } from "@/hooks/useQueryHooks";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";

// Define interface for employee data returned from useEmployees hook
interface EmployeeData {
  id: string;
  name?: string;
  email?: string;
  role?: string;
  department?: string;
  position?: string;
  status?: string;
  shift?: string;
  residency?: string;
  worker_type?: string;
  firstName?: string;
  lastName?: string;
}

export function useEmployeesList() {
  const [isNewUserDialogOpen, setIsNewUserDialogOpen] = useState(false);
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // Use department filter based on user role
  // If HR user has multiple departments, this will use the first one for filtering.
  // If all departments for an HR user should be considered, this logic or the underlying useEmployees hook would need changes.
  const departmentFilter = user?.role === UserRoleEnum.HR && Array.isArray(user.department) && user.department.length > 0 
    ? user.department[0] 
    : (user?.role === UserRoleEnum.HR && typeof user.department === 'string' ? user.department : undefined);
  
  // Use React Query hook for efficient, cached data fetching
  const { 
    data: employeesData, 
    isLoading,
  } = useEmployees({
    department: departmentFilter,
    pageSize: 100 // Fetch up to 100 employees
  });

  // Format employees data for the UI with proper name handling
  const users: User[] = employeesData?.employees?.map((emp: EmployeeData) => { // Using EmployeeData type instead of any
    return {
      id: emp.id,
      name: (typeof emp.name === 'string' && emp.name) ? emp.name : 'Unknown',
      email: (emp.email as string) || '',
      role: emp.role as UserRole, // Assuming emp.role is already UserRole compatible from useEmployees
      department: typeof emp.department === 'string' ? emp.department : '',
      position: (emp.position as string) || '',
      status: (emp.status as string) || EmployeeStatus.ACTIVE,
      shift: (emp.shift as string) || '',
      residency: (emp.residency as string) || ResidencyType.RESIDENT, // Changed default
      workerType: (emp.worker_type as string) || WorkerType.FULL_TIME, // Changed to camelCase
    };
  }) || [];

  const canCreateEmployees = user && [UserRoleEnum.APP_OWNER, UserRoleEnum.SUPER_ADMIN, UserRoleEnum.HR].includes(user.role);

  const handleDepartmentChange = useCallback(async (userId: string, newDepartment: string) => {
    try {
      
      // Use direct Supabase call
      const { error } = await supabase
        .from('employees')
        .update({ department: newDepartment, updated_at: new Date().toISOString() })
        .eq("id", userId);
      
      if (error) throw error;
      
      // Invalidate the main infinite employees query to ensure fresh data everywhere
      await queryClient.invalidateQueries({ queryKey: ['employees_infinite'] });
      
      toast.success("User department updated successfully");
    } catch {
      toast.error("Failed to update department");
    }
  }, [queryClient]);



  return {
    users,
    isLoading,
    canCreateEmployees,
    isNewUserDialogOpen,
    setIsNewUserDialogOpen,
    handleDepartmentChange
  };
}

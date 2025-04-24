import { useState, useCallback } from "react";
import { toast } from "sonner";
import { UserRole } from "@/types";
import { Employee } from "@/pages/employee/hooks/useEmployeeManagement";
import { useAuth } from "@/contexts/auth"
import { logger } from '@/utils/logger';
import { useEmployees } from "@/hooks/useQueryHooks";
import { supabase } from "@/integrations/supabase/client";

export function useEmployeesList() {
  const [isNewUserDialogOpen, setIsNewUserDialogOpen] = useState(false);
  const { user } = useAuth();

  // Use department filter based on user role
  const departmentFilter = user?.role === 'hr' ? user.department : undefined;
  
  // Use React Query hook for efficient, cached data fetching
  const { 
    data: employeesData, 
    isLoading,
    refetch: refetchEmployees
  } = useEmployees({
    department: departmentFilter,
    pageSize: 100 // Fetch up to 100 employees
  });

  // Format employees data for the UI with proper name handling
  const users = employeesData?.employees?.map(emp => {
    // Ensure we have a properly formatted name
    const fullName = emp.firstName && emp.lastName 
      ? `${emp.firstName} ${emp.lastName}` 
      : emp.name || emp.label || 'Unknown';
      
    return {
      id: emp.id,
      name: fullName, // Use the properly formatted name
      email: emp.email,
      role: emp.role,
      department: emp.department || '',
      position: emp.position || '',
      status: emp.status || 'Active',
      shift: emp.shift || '',
      residency: emp.residency || 'Resident',
      worker_type: emp.workerType || 'Full-time',
    };
  }) || [];

  const canCreateEmployees = user && ['app_owner', 'super_admin', 'hr'].includes(user.role);

  // Function to manually refresh employee data if needed
  const fetchEmployees = useCallback(async () => {
    try {
      await refetchEmployees();
      logger.log(`Refreshed employees data`);
    } catch (error) {
      logger.error('Error refreshing employee data:', error);
      toast.error('Failed to refresh employees');
    }
  }, [refetchEmployees]);

  const handleRoleChange = async (userId: string, newRole: UserRole) => {
    try {
      logger.log('Handling role change:', { userId, newRole });
      
      // Use direct Supabase call
      const { error } = await supabase
        .from('employees')
        .update({ role: newRole, updated_at: new Date().toISOString() })
        .eq('id', userId);
      
      if (error) throw error;
      
      // Refresh the cache after update
      await refetchEmployees();
      
      toast.success("User role updated successfully");
    } catch (error) {
      logger.error("Error changing role:", String(error));
      toast.error("Failed to update user role");
    }
  };
  
  const handleDepartmentChange = async (userId: string, newDepartment: string) => {
    try {
      logger.log('Handling department change:', { userId, newDepartment });
      
      // Use direct Supabase call
      const { error } = await supabase
        .from('employees')
        .update({ department: newDepartment, updated_at: new Date().toISOString() })
        .eq('id', userId);
      
      if (error) throw error;
      
      // Refresh the cache after update
      await refetchEmployees();
      
      toast.success("User department updated successfully");
    } catch (error) {
      logger.error("Error changing department:", String(error));
      toast.error("Failed to update department");
    }
  };

  const addEmployee = async (employee: Omit<Employee, 'id'>) => {
    try {
      logger.log('Adding new employee:', employee);
      
      if (!canCreateEmployees) {
        toast.error("You don't have permission to create employees");
        return;
      }
      
      if (!user?.companyId) {
        toast.error("Cannot add employee: Your user profile is missing a company association.");
        logger.error('Error adding employee: Logged-in user does not have a companyId.');
        return;
      }

      const nameParts = employee.name.split(' ');
      const firstName = nameParts[0];
      const lastName = nameParts.slice(1).join(' ');
      
      const employeeData = {
        first_name: firstName,
        last_name: lastName,
        email: employee.email,
        role: employee.role,
        department: employee.department,
        position: employee.position,
        shift: employee.shift,
        status: employee.status || 'Active',
        residency: employee.residency || 'Resident',
        worker_type: employee.worker_type || 'Full-time',
        company_id: user.companyId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      
      logger.log('Inserting employee data:', employeeData);
      
      // Use direct Supabase call
      const { data, error } = await supabase
        .from('employees')
        .insert(employeeData)
        .select();
      
      if (error) {
        logger.error('Supabase error details:', String(error));
        throw error;
      }
      
      if (data && data[0]) {
        // Refresh the cache after adding a new employee
        await refetchEmployees();
        toast.success("Employee added successfully");
        setIsNewUserDialogOpen(false);
      }
    } catch (error: unknown) {
      // Properly type the error for the logger
      logger.error("Error adding employee:", String(error));
      if (typeof error === "object" && error !== null && "message" in error && typeof (error as { message?: string }).message === "string") {
        const errMsg = (error as { message?: string }).message;
        if (errMsg.includes("row-level security policy")) {
          toast.error("Security permissions error: Unable to add employee. Please contact your administrator.");
        } else {
          toast.error(`Failed to add employee: ${errMsg}`);
        }
      } else {
        toast.error("Failed to add employee: Unknown error");
      }
    }
  };

  return {
    users,
    isLoading,
    canCreateEmployees,
    isNewUserDialogOpen,
    setIsNewUserDialogOpen,
    handleRoleChange,
    handleDepartmentChange,
    addEmployee
  };
}

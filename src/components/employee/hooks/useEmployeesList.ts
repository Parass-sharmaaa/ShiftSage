import { useState, useCallback } from "react"
import { toast } from "sonner";
import { UserRole } from "@/types";
import { Employee } from "@/pages/employee/hooks/useEmployeeManagement";
import { useAuth } from "@/contexts/auth"
import logger from "@/lib/logger";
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
  const departmentFilter = user?.role === "hr" && Array.isArray(user.department) && user.department.length > 0 
    ? user.department[0] 
    : (user?.role === "hr" && typeof user.department === 'string' ? user.department : undefined);
  
  // Use React Query hook for efficient, cached data fetching
  const { 
    data: employeesData, 
    isLoading,
  } = useEmployees({
    department: departmentFilter,
    pageSize: 100 // Fetch up to 100 employees
  });

  // Format employees data for the UI with proper name handling
  const users: Employee[] = employeesData?.employees?.map((emp: EmployeeData) => { // Using EmployeeData type instead of any
    return {
      id: emp.id,
      name: (typeof emp.name === 'string' && emp.name) ? emp.name : 'Unknown',
      email: (emp.email as string) || '',
      role: emp.role as UserRole, // Assuming emp.role is already UserRole compatible from useEmployees
      department: typeof emp.department === 'string' ? emp.department : '',
      position: (emp.position as string) || '',
      status: (emp.status as string) || 'Active',
      shift: (emp.shift as string) || '',
      residency: (emp.residency as string) || 'FROM_HOOK_EMPTY_OR_NULL', // Changed default
      worker_type: (emp.worker_type as string) || 'Full-time',
    };
  }) || [];

  const canCreateEmployees = user && ["app_owner", "super_admin", "hr"].includes(user.role);

  const handleDepartmentChange = useCallback(async (userId: string, newDepartment: string) => {
    try {
      logger.debug("Handling department change", { userId, newDepartment });
      
      // Use direct Supabase call
      const { error } = await supabase
        .from('employees')
        .update({ department: newDepartment, updated_at: new Date().toISOString() })
        .eq("id", userId);
      
      if (error) throw error;
      
      // Invalidate the main infinite employees query to ensure fresh data everywhere
      await queryClient.invalidateQueries({ queryKey: ['employees_infinite'] });
      
      toast.success("User department updated successfully");
    } catch (error) {
      logger.error("Error changing department:", { error: String(error) });
      toast.error("Failed to update department");
    }
  }, [queryClient]);

  const addEmployee = useCallback(async (employee: Omit<Employee, "id">) => {
    try {
      logger.debug("Adding new employee", { employee });
      
      if (!canCreateEmployees) {
        toast.error("You don't have permission to create employees");
        return;
      }
      
      if (!user?.companyId) {
        toast.error("Cannot add employee: Your user profile is missing a company association.");
        logger.error("Error adding employee: Logged-in user does not have a companyId.");
        return;
      }

      const nameParts = employee.name.split(" ");
      const firstName = nameParts[0];
      const lastName = nameParts.slice(1).join(" ");
      
      const employeeData = {
        first_name: firstName,
        last_name: lastName,
        email: employee.email,
        role: employee.role,
        department: employee.department,
        position: employee.position,
        shift: employee.shift,
        status: employee.status || "Active",
        residency: employee.residency || "Resident",
        worker_type: employee.worker_type || "Full-time",
        company_id: user.companyId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      
      logger.debug("Inserting employee data", { employeeData });
      
      // Use direct Supabase call
      const { data, error } = await supabase
        .from('employees')
        .insert(employeeData)
        .select();
      
      if (error) {
        logger.error("Supabase error details:", { error: String(error) });
        throw error;
      }
      
      if (data && data[0]) {
        // Invalidate the main infinite employees query
        await queryClient.invalidateQueries({ queryKey: ['employees_infinite'] });
        toast.success("Employee added successfully");
        setIsNewUserDialogOpen(false);
      }
    } catch (error: unknown) {
      // Properly type the error for the logger
      logger.error("Error adding employee:", { error: String(error) });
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
  }, [canCreateEmployees, user, queryClient]);

  return {
    users,
    isLoading,
    canCreateEmployees,
    isNewUserDialogOpen,
    setIsNewUserDialogOpen,
    handleDepartmentChange,
    addEmployee
  };
}

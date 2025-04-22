import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { UserRole } from "@/types";
import { Employee } from "@/pages/employee/hooks/useEmployeeManagement";
// Employee: { id, name, email, role, department, position, status, shift, residency, worker_type }
import { useAuth } from "@/contexts/auth"
import { logger } from '@/utils/logger';;

export function useEmployeesList() {
  const [users, setUsers] = useState<Employee[]>([]);
  const [isNewUserDialogOpen, setIsNewUserDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();

  const canCreateEmployees = user && ['app_owner', 'super_admin', 'hr'].includes(user.role);

  const fetchEmployees = useCallback(async () => {
  try {
    setIsLoading(true);
    let employees: unknown[] = [];
    let query = supabase.from('employees').select('*');
    // Add unknown filters based on user/role here if needed
    if (user && user.role !== 'app_owner' && user.role !== 'super_admin') {
      if (user.role === 'hr' && user.department) {
        query = query.eq('department', user.department);
      }
    }
    const { data, error } = await query;
    if (error) throw error;
    if (data) {
      employees = (data as Employee[]).map((emp: Employee) => ({
        id: emp.id,
        name: emp.name,
        email: emp.email,
        role: emp.role,
        department: emp.department || '',
        position: emp.position || '',
        status: emp.status || 'Active',
        shift: emp.shift || '',
        residency: emp.residency || 'Resident',
        worker_type: emp.worker_type || 'Full-time',
      }));
      setUsers(employees as Employee[]);
    }
    logger.log(`Loaded ${employees.length} employees from Supabase`);
  } catch (error) {
    logger.error('Error loading employee data:', error);
    toast.error('Failed to load employees');
  } finally {
    setIsLoading(false);
  }
}, [user]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const handleRoleChange = async (userId: string, newRole: UserRole) => {
    try {
      logger.log('Handling role change:', { userId, newRole });
      
      const { error } = await supabase
        .from('employees')
        .update({ role: newRole })
        .eq('id', userId);
      
      if (error) throw error;
      
      setUsers(users.map(user => 
        user.id === userId ? { ...user, role: newRole } : user
      ));
      
      toast.success("User role updated successfully");
    } catch (error) {
      logger.error("Error changing role:", error);
      toast.error("Failed to update user role");
    }
  };
  
  const handleDepartmentChange = async (userId: string, newDepartment: string) => {
    try {
      logger.log('Handling department change:', { userId, newDepartment });
      
      const { error } = await supabase
        .from('employees')
        .update({ department: newDepartment })
        .eq('id', userId);
      
      if (error) throw error;
      
      setUsers(users.map(user => 
        user.id === userId ? { ...user, department: newDepartment } : user
      ));
      
      toast.success("User department updated successfully");
    } catch (error) {
      logger.error("Error changing department:", error);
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
        company_id: user.companyId
      };
      
      logger.log('Inserting employee data:', employeeData);
      
      const { data, error } = await supabase
        .from('employees')
        .insert(employeeData)
        .select();
      
      if (error) {
        logger.error('Supabase error details:', error);
        throw error;
      }
      
      if (data && data[0]) {
        const newEmployee: Employee = {
          id: data[0].id,
          name: `${data[0].first_name ?? ''} ${data[0].last_name ?? ''}`.trim(),
          email: data[0].email,
          role: data[0].role,
          department: data[0].department || '',
          position: data[0].position || '',
          status: data[0].status || 'Active',
          shift: data[0].shift || '',
          residency: data[0].residency || 'Resident',
          worker_type: data[0].worker_type || 'Full-time',
        };
        setUsers(prev => [...prev, newEmployee]);
        toast.success("Employee added successfully");
        setIsNewUserDialogOpen(false);
      }
    } catch (error: unknown) {
      logger.error("Error adding employee:", error);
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

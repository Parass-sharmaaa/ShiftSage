import { useState, useCallback, useEffect } from "react";
import { toast } from "sonner";
import { UserRole } from "@/types";
import { supabase } from "@/integrations/supabase/client"
// Logger import removed as it's not being used;

// Type definition for Employee
export interface Employee {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  position: string;
  status: string;
  shift: string;
  residency: string;
  worker_type: string;
}

export function useEmployeeManagement() {
  // State management
  const [activeTab, setActiveTab] = useState("employees");
  const [isProfileDialogOpen, setIsProfileDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isOvertimeDialogOpen, setIsOvertimeDialogOpen] = useState(false);
  const [isChangeDeptDialogOpen, setIsChangeDeptDialogOpen] = useState(false);
  const [isChangeStatusDialogOpen, setIsChangeStatusDialogOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<null | Employee>(null);
  const [users, setUsers] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch employees from Supabase
  useEffect(() => {
    async function fetchEmployees() {
      try {
        setIsLoading(true);
        
        const { data, error } = await supabase
          .from('employees')
          .select('*');
          
        if (error) {
          throw error;
        }
        
        // Transform the data to match the Employee type
        const employees = data?.map(emp => ({
          id: emp.id,
          name: `${emp.first_name} ${emp.last_name}`,
          email: emp.email,
          role: emp.role as UserRole,
          department: emp.department || '',
          position: emp.position || '',
          status: emp.status || 'Active',
          shift: emp.shift || '',
          residency: emp.residency || 'Resident',
          worker_type: emp.worker_type || 'Full-time'
        })) || [];
        
        setUsers(employees);
        // logger.log('Loaded employees from Supabase:', employees.length);
      } catch {
        // logger.error('Error loading employees:', _error);
        toast.error('Failed to load employees');
      } finally {
        setIsLoading(false);
      }
    }
    
    fetchEmployees();
  }, []);

  // Employee action handlers
  const viewEmployeeProfile = useCallback((employee: Employee) => {
    // logger.log('Opening employee profile dialog:', employee);
    setSelectedEmployee(employee);
    setIsProfileDialogOpen(true);
  }, []);

  const handleEditUser = useCallback((employee: Employee) => {
    // logger.log('Opening edit employee dialog:', employee);
    setSelectedEmployee(employee);
    setIsEditDialogOpen(true);
  }, []);

  const viewOvertimeHistory = useCallback((employee: Employee) => {
    // logger.log('Opening overtime history dialog:', employee);
    setSelectedEmployee(employee);
    setIsOvertimeDialogOpen(true);
  }, []);

  const openChangeDepartmentDialog = useCallback((employee: Employee) => {
    // logger.log('Opening change department dialog:', employee);
    setSelectedEmployee(employee);
    setIsChangeDeptDialogOpen(true);
  }, []);

  const openChangeStatusDialog = useCallback((employee: Employee) => {
    // logger.log('Opening change status dialog:', employee);
    setSelectedEmployee(employee);
    setIsChangeStatusDialogOpen(true);
  }, []);

  // Data update handlers
  const saveEditedUser = async (updatedEmployee: Employee) => {
    try {
      // logger.log('Saving edited employee:', updatedEmployee);
      // Split the name into first and last name
      const nameParts = updatedEmployee.name.split(' ');
      const firstName = nameParts[0];
      const lastName = nameParts.slice(1).join(' ');
      const { error } = await supabase
        .from('employees')
        .update({
          first_name: firstName,
          last_name: lastName,
          email: updatedEmployee.email,
          role: updatedEmployee.role,
          department: updatedEmployee.department,
          position: updatedEmployee.position,
          shift: updatedEmployee.shift,
          status: updatedEmployee.status,
          residency: updatedEmployee.residency,
          worker_type: updatedEmployee.worker_type
        })
        .eq('id', updatedEmployee.id);
      if (error) throw error;
      // Update local state
      setUsers(users.map(user => 
        user.id === updatedEmployee.id ? updatedEmployee : user
      ));
      setIsEditDialogOpen(false);
      toast.success("Employee information updated successfully");
    } catch {
      // logger.error('Error updating employee:', _error);
      toast.error('Failed to update employee information');
    }
  };

  const saveDepartmentChange = async (userId: string, newDepartment: string) => {
    try {
      // logger.log('Saving department change:', { userId, newDepartment });
      const { error } = await supabase
        .from('employees')
        .update({ department: newDepartment })
        .eq('id', userId);
      if (error) throw error;
      // Update local state
      setUsers(users.map(user => 
        user.id === userId ? { ...user, department: newDepartment } : user
      ));
      setIsChangeDeptDialogOpen(false);
      toast.success(`Department changed to ${newDepartment} successfully`);
    } catch {
      // logger.error('Error changing department:', _error);
      toast.error('Failed to change department');
    }
  };

  const saveStatusChange = async (userId: string, newStatus: string) => {
    try {
      // logger.log('Saving status change:', { userId, newStatus });
      const { error } = await supabase
        .from('employees')
        .update({ status: newStatus })
        .eq('id', userId);
      if (error) throw error;
      // Update local state
      setUsers(users.map(user => 
        user.id === userId ? { ...user, status: newStatus } : user
      ));
      setIsChangeStatusDialogOpen(false);
      toast.success(`Status changed to ${newStatus} successfully`);
    } catch {
      // logger.error('Error changing status:', _error);
      toast.error('Failed to change status');
    }
  };

  const deleteUser = async (userId: string) => {
    try {
      if (confirm("Are you sure you want to delete this employee?")) {
        // logger.log('Deleting user:', userId);
        const { error } = await supabase
          .from('employees')
          .delete()
          .eq('id', userId);
        if (error) throw error;
        // Update local state
        setUsers(users.filter(user => user.id !== userId));
        toast.success("Employee deleted successfully");
      }
    } catch {
      // logger.error('Error deleting employee:', _error);
      toast.error('Failed to delete employee');
    }
  };

  // Dialog state handlers
  const handleProfileDialogClose = (open: boolean) => {
    // logger.log('Profile dialog state change:', open);
    if (!open) {
      setSelectedEmployee(null);
    }
    setIsProfileDialogOpen(open);
  };

  const handleEditDialogClose = (open: boolean) => {
    // logger.log('Edit dialog state change:', open);
    if (!open) {
      setSelectedEmployee(null);
    }
    setIsEditDialogOpen(open);
  };

  const handleOvertimeDialogClose = (open: boolean) => {
    // logger.log('Overtime dialog state change:', open);
    if (!open) {
      setSelectedEmployee(null);
    }
    setIsOvertimeDialogOpen(open);
  };

  const handleChangeDeptDialogClose = (open: boolean) => {
    // logger.log('Change department dialog state change:', open);
    if (!open) {
      setSelectedEmployee(null);
    }
    setIsChangeDeptDialogOpen(open);
  };

  const handleChangeStatusDialogClose = (open: boolean) => {
    // logger.log('Change status dialog state change:', open);
    if (!open) {
      setSelectedEmployee(null);
    }
    setIsChangeStatusDialogOpen(open);
  };

  return {
    // State
    activeTab,
    setActiveTab,
    isProfileDialogOpen,
    isEditDialogOpen,
    isOvertimeDialogOpen,
    isChangeDeptDialogOpen,
    isChangeStatusDialogOpen,
    selectedEmployee,
    users,
    isLoading,
    
    // Action handlers
    viewEmployeeProfile,
    handleEditUser,
    viewOvertimeHistory,
    openChangeDepartmentDialog,
    openChangeStatusDialog,
    saveEditedUser,
    saveDepartmentChange,
    saveStatusChange,
    deleteUser,
    
    // Dialog handlers
    handleProfileDialogClose,
    handleEditDialogClose,
    handleOvertimeDialogClose,
    handleChangeDeptDialogClose,
    handleChangeStatusDialogClose
  };
}

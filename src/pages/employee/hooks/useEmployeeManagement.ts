import { useState, useCallback, useMemo } from "react";
import { toast } from "sonner";
import { UserRole } from "@/types";
import { supabase } from "@/integrations/supabase/client"
import logger from '@/lib/logger';
import { useEmployees } from "@/hooks/useQueryHooks";
import { adminPasswordResetService } from "@/services/adminPasswordResetService";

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

// Define interface for employee data returned from useEmployees hook
interface EmployeeFromQueryHook {
  id: string;
  email?: string;
  role?: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  department?: string;
  position?: string;
  status?: string;
  shift?: string;
  residency?: string;
  worker_type?: string;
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
  const [isNewUserDialogOpen, setIsNewUserDialogOpen] = useState(false);
  
  // Password reset state
  const [isPasswordResetDialogOpen, setIsPasswordResetDialogOpen] = useState(false);
  const [passwordResetEmployee, setPasswordResetEmployee] = useState<Employee | null>(null);
  
  // Use useEmployees hook for data, loading state, and refetch
  const { 
    data: employeeData, 
    isLoading, 
    refetch: refetchEmployeeListFromQueryHook 
  } = useEmployees({
    pageSize: 1000, // Fetch a large number, assuming no client-side pagination in this hook
    // department: undefined, // Or pass relevant filters if needed
    enabled: true // Ensure it's enabled
  });

  // Transform employeeData for consistency if necessary, or use directly
  // The Employee type in this file might differ slightly from useEmployees's return.
  // For now, let's assume useEmployees returns data compatible with the Employee interface here
  // or can be easily mapped.
  const users: Employee[] = useMemo(() => {
    if (!employeeData?.employees) return [];
    // Assuming employeeData.employees is an array of objects that need mapping
    // to the local Employee interface if they are different.
    // If they are already compatible, this mapping can be simplified or removed.
    return employeeData.employees.map((emp: EmployeeFromQueryHook) => {
      const fName = emp.firstName || '';
      const lName = emp.lastName || '';
      const calculatedName = `${fName} ${lName}`.trim(); // Ensures empty string if both are empty

      return {
        id: emp.id,
        name: calculatedName, // Use the directly calculated name
        email: emp.email as string || '',
        role: emp.role as UserRole,
        department: emp.department as string || '',
        position: emp.position as string || '',
        status: emp.status as string || 'Active', 
        shift: emp.shift as string || '',
        residency: emp.residency as string || 'Resident', 
        worker_type: emp.worker_type as string || 'Full-time' 
      };
    });
  }, [employeeData]);

  // Employee action handlers
  const viewEmployeeProfile = useCallback((employee: Employee) => {
    logger.debug('Opening employee profile dialog', { employee });
    setSelectedEmployee(employee);
    setIsProfileDialogOpen(true);
  }, []);

  const handleEditUser = useCallback((employee: Employee) => {
    logger.debug('Opening edit employee dialog', { employee });
    setSelectedEmployee(employee);
    setIsEditDialogOpen(true);
  }, []);

  const viewOvertimeHistory = useCallback((employee: Employee) => {
    logger.debug('Opening overtime history dialog', { employee });
    setSelectedEmployee(employee);
    setIsOvertimeDialogOpen(true);
  }, []);

  const openChangeDepartmentDialog = useCallback((employee: Employee) => {
    logger.debug('Opening change department dialog', { employee });
    setSelectedEmployee(employee);
    setIsChangeDeptDialogOpen(true);
  }, []);

  const openChangeStatusDialog = useCallback((employee: Employee) => {
    logger.debug('Opening change status dialog', { employee });
    setSelectedEmployee(employee);
    setIsChangeStatusDialogOpen(true);
  }, []);

  const openNewUserDialog = useCallback(() => {
    logger.debug('Opening new user dialog');
    setSelectedEmployee(null);
    setIsNewUserDialogOpen(true);
  }, []);

  const handlePasswordReset = useCallback((employee: Employee) => {
    logger.debug('Opening password reset dialog', { employee });
    setPasswordResetEmployee(employee);
    setIsPasswordResetDialogOpen(true);
  }, []);

  const onResetPassword = useCallback(async (userId: string, newPassword: string): Promise<void> => {
    try {
      await adminPasswordResetService.resetUserPassword(userId, newPassword);
    } catch (error) {
      // Error handling is done in the service
      throw error;
    }
  }, []);

  // Data update handlers
  const saveEditedUser = async (updatedEmployee: Employee) => {
    try {
      logger.debug('Saving edited employee', { updatedEmployee });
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
      // Refetch to update the list from source
      await refetchEmployeeListFromQueryHook();
      setIsEditDialogOpen(false);
      toast.success("Employee information updated successfully");
    } catch {
      toast.error('Failed to update employee information');
    }
  };

  const saveDepartmentChange = async (userId: string, newDepartment: string) => {
    try {
      logger.debug('Saving department change', { userId, newDepartment });
      
      // Handle the display message appropriately based on department value
      const displayDepartment = newDepartment === "" ? "Unassigned" : newDepartment;
      
      const { error } = await supabase
        .from('employees')
        .update({ department: newDepartment }) // Keep sending the original value to database
        .eq('id', userId);
        
      if (error) throw error;
      
      // Refetch to update the list from source
      await refetchEmployeeListFromQueryHook();
      setIsChangeDeptDialogOpen(false);
      toast.success(`Department changed to ${displayDepartment} successfully`);
    } catch (error) {
      logger.error('Failed to change department', { error });
      toast.error('Failed to change department');
    }
  };

  const saveStatusChange = async (userId: string, newStatus: string) => {
    try {
      logger.debug('Saving status change', { userId, newStatus });
      const { error } = await supabase
        .from('employees')
        .update({ status: newStatus })
        .eq('id', userId);
      if (error) throw error;
      // Refetch from the source to ensure consistency
      await refetchEmployeeListFromQueryHook();
      setIsChangeStatusDialogOpen(false);
      toast.success(`Status changed to ${newStatus} successfully`);
    } catch {
      toast.error('Failed to change status');
    }
  };

  const deleteUser = async (userId: string) => {
    try {
      if (confirm("Are you sure you want to delete this employee?")) {
        logger.debug('Deleting user', { userId });
        const { error } = await supabase
          .from('employees')
          .delete()
          .eq('id', userId);
        if (error) throw error;
        // Refetch to update the list from source
        await refetchEmployeeListFromQueryHook();
        toast.success("Employee deleted successfully");
      }
    } catch {
      toast.error('Failed to delete employee');
    }
  };

  // Dialog close handlers with consistent pattern
  const handleProfileDialogClose = (open: boolean) => {
    logger.debug('Profile dialog state change', { open });
    if (!open) {
      setSelectedEmployee(null);
    }
    setIsProfileDialogOpen(open);
  };

  const handleEditDialogClose = (open: boolean) => {
    logger.debug('Edit dialog state change', { open });
    if (!open) {
      setSelectedEmployee(null);
    }
    setIsEditDialogOpen(open);
  };

  const handleOvertimeDialogClose = (open: boolean) => {
    logger.debug('Overtime dialog state change', { open });
    if (!open) {
      setSelectedEmployee(null);
    }
    setIsOvertimeDialogOpen(open);
  };

  const handleChangeDeptDialogClose = (open: boolean) => {
    logger.debug('Change department dialog state change', { open });
    if (!open) {
      setSelectedEmployee(null);
    }
    setIsChangeDeptDialogOpen(open);
  };

  const handleChangeStatusDialogClose = (open: boolean) => {
    logger.debug('Change status dialog state change', { open });
    if (!open) {
      setSelectedEmployee(null);
    }
    setIsChangeStatusDialogOpen(open);
  };

  const handleNewUserDialogClose = (open: boolean) => {
    logger.debug('New User dialog state change', { open });
    // No selected employee to clear for new user dialog
    setIsNewUserDialogOpen(open);
  };

  const handlePasswordResetDialogClose = (open: boolean) => {
    logger.debug('Password reset dialog state change', { open });
    if (!open) {
      setPasswordResetEmployee(null);
    }
    setIsPasswordResetDialogOpen(open);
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
    
    // Password reset state
    isPasswordResetDialogOpen,
    passwordResetEmployee,
    
    // Action handlers
    viewEmployeeProfile,
    handleEditUser,
    viewOvertimeHistory,
    openChangeDepartmentDialog,
    openChangeStatusDialog,
    openNewUserDialog,
    handlePasswordReset,
    onResetPassword,
    saveEditedUser,
    saveDepartmentChange,
    saveStatusChange,
    deleteUser,
    
    // Dialog handlers
    handleProfileDialogClose,
    handleEditDialogClose,
    handleOvertimeDialogClose,
    handleChangeDeptDialogClose,
    handleChangeStatusDialogClose,
    handleNewUserDialogClose,
    handlePasswordResetDialogClose,
    isNewUserDialogOpen
  };
}

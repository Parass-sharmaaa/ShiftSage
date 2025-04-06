
import { useState, useCallback } from "react";
import { mockUsers } from "@/data/mockData";
import { toast } from "sonner";
import { UserRole } from "@/types";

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
  const [users, setUsers] = useState<Employee[]>(mockUsers as Employee[]);

  // Employee action handlers
  const viewEmployeeProfile = useCallback((employee: Employee) => {
    console.log('Opening employee profile dialog:', employee);
    setSelectedEmployee(employee);
    setIsProfileDialogOpen(true);
  }, []);

  const handleEditUser = useCallback((employee: Employee) => {
    console.log('Opening edit employee dialog:', employee);
    setSelectedEmployee(employee);
    setIsEditDialogOpen(true);
  }, []);

  const viewOvertimeHistory = useCallback((employee: Employee) => {
    console.log('Opening overtime history dialog:', employee);
    setSelectedEmployee(employee);
    setIsOvertimeDialogOpen(true);
  }, []);

  const openChangeDepartmentDialog = useCallback((employee: Employee) => {
    console.log('Opening change department dialog:', employee);
    setSelectedEmployee(employee);
    setIsChangeDeptDialogOpen(true);
  }, []);

  const openChangeStatusDialog = useCallback((employee: Employee) => {
    console.log('Opening change status dialog:', employee);
    setSelectedEmployee(employee);
    setIsChangeStatusDialogOpen(true);
  }, []);

  // Data update handlers
  const saveEditedUser = (updatedEmployee: Employee) => {
    console.log('Saving edited employee:', updatedEmployee);
    setUsers(users.map(user => 
      user.id === updatedEmployee.id ? updatedEmployee : user
    ));
    
    setIsEditDialogOpen(false);
    toast.success("Employee information updated successfully");
  };

  const saveDepartmentChange = (userId: string, newDepartment: string, reason: string) => {
    console.log('Saving department change:', { userId, newDepartment, reason });
    setUsers(users.map(user => 
      user.id === userId ? { ...user, department: newDepartment } : user
    ));
    setIsChangeDeptDialogOpen(false);
    toast.success(`Department changed to ${newDepartment} successfully`);
  };

  const saveStatusChange = (userId: string, newStatus: string, reason: string) => {
    console.log('Saving status change:', { userId, newStatus, reason });
    setUsers(users.map(user => 
      user.id === userId ? { ...user, status: newStatus } : user
    ));
    setIsChangeStatusDialogOpen(false);
    toast.success(`Status changed to ${newStatus} successfully`);
  };

  const deleteUser = (userId: string) => {
    console.log('Deleting user:', userId);
    if (confirm("Are you sure you want to delete this employee?")) {
      setUsers(users.filter(user => user.id !== userId));
      toast.success("Employee deleted successfully");
    }
  };

  // Dialog state handlers
  const handleProfileDialogClose = (open: boolean) => {
    console.log('Profile dialog state change:', open);
    if (!open) {
      setSelectedEmployee(null);
    }
    setIsProfileDialogOpen(open);
  };

  const handleEditDialogClose = (open: boolean) => {
    console.log('Edit dialog state change:', open);
    if (!open) {
      setSelectedEmployee(null);
    }
    setIsEditDialogOpen(open);
  };

  const handleOvertimeDialogClose = (open: boolean) => {
    console.log('Overtime dialog state change:', open);
    if (!open) {
      setSelectedEmployee(null);
    }
    setIsOvertimeDialogOpen(open);
  };

  const handleChangeDeptDialogClose = (open: boolean) => {
    console.log('Change department dialog state change:', open);
    if (!open) {
      setSelectedEmployee(null);
    }
    setIsChangeDeptDialogOpen(open);
  };

  const handleChangeStatusDialogClose = (open: boolean) => {
    console.log('Change status dialog state change:', open);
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

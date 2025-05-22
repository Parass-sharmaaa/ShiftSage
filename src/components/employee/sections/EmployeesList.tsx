import React from 'react';
import { User } from "@/types";
import { EmployeeTable } from "../EmployeeTable";
import { Skeleton } from "@/components/ui/skeleton";
import { FileQuestion } from "lucide-react";
import { AddEmployeeDialog } from "../AddEmployeeDialog";

interface EmployeesListProps {
  users: User[];
  isLoading: boolean;
  canCreateUsers?: boolean;
  isNewUserDialogOpen?: boolean;
  setIsNewUserDialogOpen?: (open: boolean) => void;
  addEmployee?: (employeeData: Partial<Omit<User, 'id'>> & { email: string; name: string; role: string }) => Promise<void>;
  handleDepartmentChange: (userId: string, newDepartment: string) => void;
  onViewProfile: (employee: User) => void;
  onEdit: (employee: User) => void;
  onViewOvertimeHistory: (employee: User) => void;
  onChangeStatus: (employee: User) => void;
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
}

export function EmployeesList({
  users,
  isLoading,
  canCreateUsers,
  isNewUserDialogOpen,
  setIsNewUserDialogOpen,
  addEmployee,
  handleDepartmentChange,
  onViewProfile,
  onEdit,
  onViewOvertimeHistory,
  onChangeStatus
}: EmployeesListProps) {
  if (isLoading && users.length === 0) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    );
  }
  
  if (users.length === 0 && !isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <FileQuestion className="h-16 w-16 text-muted-foreground mb-4" />
        <h3 className="text-xl font-semibold mb-2">No employees found</h3>
        <p className="text-muted-foreground mb-6 max-w-md">
          You haven't added any employees yet. 
          {canCreateUsers && addEmployee && setIsNewUserDialogOpen && typeof isNewUserDialogOpen !== 'undefined' 
            ? "Click the \"Add New Employee\" button to get started."
            : "Please contact an administrator to add employees."}
        </p>
        {canCreateUsers && addEmployee && setIsNewUserDialogOpen && typeof isNewUserDialogOpen !== 'undefined' && (
          <AddEmployeeDialog
            open={isNewUserDialogOpen}
            onOpenChange={setIsNewUserDialogOpen}
            onAddEmployee={addEmployee}
          />
        )}
      </div>
    );
  }
  
  return (
    <EmployeeTable
      handleDepartmentChange={handleDepartmentChange}
      viewEmployeeProfile={onViewProfile}
      handleEditUser={onEdit}
      viewOvertimeHistory={onViewOvertimeHistory}
      openChangeStatusDialog={onChangeStatus}
    />
  );
}

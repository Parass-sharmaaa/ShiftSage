
import { Employee } from "@/pages/employee/hooks/useEmployeeManagement";
import { EmployeeTable } from "../EmployeeTable";
import { Skeleton } from "@/components/ui/skeleton";
import { FileQuestion } from "lucide-react";
import { AddEmployeeDialog } from "../AddEmployeeDialog";
import { UserRole } from "@/types";

interface EmployeesListProps {
  users: Employee[];
  isLoading: boolean;
  canCreateUsers: boolean;
  isNewUserDialogOpen: boolean;
  setIsNewUserDialogOpen: (open: boolean) => void;
  addEmployee: (employee: Omit<Employee, 'id'>) => Promise<void>;
  handleRoleChange: (userId: string, newRole: UserRole) => void;
  handleDepartmentChange: (userId: string, newDepartment: string) => void;
  onViewProfile: (employee: Employee) => void;
  onEdit: (employee: Employee) => void;
  onViewOvertimeHistory: (employee: Employee) => void;
  onChangeDepartment: (employee: Employee) => void;
  onChangeStatus: (employee: Employee) => void;
}

export function EmployeesList({
  users,
  isLoading,
  canCreateUsers,
  isNewUserDialogOpen,
  setIsNewUserDialogOpen,
  addEmployee,
  handleRoleChange,
  handleDepartmentChange,
  onViewProfile,
  onEdit,
  onViewOvertimeHistory,
  onChangeDepartment,
  onChangeStatus
}: EmployeesListProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    );
  }
  
  if (users.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <FileQuestion className="h-16 w-16 text-muted-foreground mb-4" />
        <h3 className="text-xl font-semibold mb-2">No employees found</h3>
        <p className="text-muted-foreground mb-6 max-w-md">
          You haven't added any employees yet. {canCreateUsers ? "Click the \"Add New Employee\" button to get started." : "Please contact an administrator to add employees."}
        </p>
        {canCreateUsers && (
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
      employees={users}
      handleRoleChange={handleRoleChange}
      handleDepartmentChange={handleDepartmentChange}
      viewEmployeeProfile={onViewProfile}
      handleEditUser={onEdit}
      viewOvertimeHistory={onViewOvertimeHistory}
      openChangeDepartmentDialog={onChangeDepartment}
      openChangeStatusDialog={onChangeStatus}
    />
  );
}

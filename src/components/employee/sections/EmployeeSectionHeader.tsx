
import { AddEmployeeDialog } from "../AddEmployeeDialog";
import { Employee } from "@/pages/employee/hooks/useEmployeeManagement";

interface EmployeeSectionHeaderProps {
  canCreateUsers: boolean;
  showAddButton: boolean;
  isNewUserDialogOpen: boolean;
  setIsNewUserDialogOpen: (open: boolean) => void;
  addEmployee: (employee: Omit<Employee, 'id'>) => Promise<void>;
}

export function EmployeeSectionHeader({
  canCreateUsers,
  showAddButton,
  isNewUserDialogOpen,
  setIsNewUserDialogOpen,
  addEmployee
}: EmployeeSectionHeaderProps) {
  return (
    <div className="flex justify-between items-center mb-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Employee Management</h1>
        <p className="text-muted-foreground">
          Manage employees, user accounts, and overtime requests
        </p>
      </div>
      
      {showAddButton && canCreateUsers && (
        <AddEmployeeDialog
          open={isNewUserDialogOpen}
          onOpenChange={setIsNewUserDialogOpen}
          onAddEmployee={addEmployee}
        />
      )}
    </div>
  );
}

import { AddEmployeeDialog } from "../AddEmployeeDialog";
import { Employee } from "@/pages/employee/hooks/useEmployeeManagement";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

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
    <div className="flex items-center justify-center w-full my-0">
      {showAddButton && canCreateUsers && (
        <>
          <Button
            onClick={() => setIsNewUserDialogOpen(true)}
            className="bg-primary text-primary-foreground rounded-full px-6 py-2 font-semibold shadow-md hover:bg-primary/90 flex items-center gap-2"
            size="lg"
          >
            <Plus className="h-5 w-5 mr-2" />
            New Employee
          </Button>
          <AddEmployeeDialog
            open={isNewUserDialogOpen}
            onOpenChange={setIsNewUserDialogOpen}
            onAddEmployee={addEmployee}
          />
        </>
      )}
    </div>
  );
}

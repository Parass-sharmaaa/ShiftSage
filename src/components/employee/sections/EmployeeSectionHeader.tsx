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
    <div className="flex items-center justify-between mb-6">
      
      {/* Action Button */}
      {showAddButton && canCreateUsers && (
        <div className="flex items-center gap-2">
          <Button
            onClick={() => setIsNewUserDialogOpen(true)}
            className="bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-lg shadow-sm transition-colors duration-200 flex items-center gap-2"
            size="sm"
          >
            <Plus className="h-4 w-4" />
            New Employee
          </Button>
          <AddEmployeeDialog
            open={isNewUserDialogOpen}
            onOpenChange={setIsNewUserDialogOpen}
            onAddEmployee={addEmployee}
          />
        </div>
      )}
    </div>
  );
}

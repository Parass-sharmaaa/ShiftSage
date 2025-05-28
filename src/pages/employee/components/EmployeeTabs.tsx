import { EmployeesSection } from "@/components/employee/EmployeesSection";
import { Employee } from "../hooks/useEmployeeManagement";

interface EmployeeTabsProps {
  onViewProfile: (employee: Employee) => void;
  onEdit: (employee: Employee) => void;
  onViewOvertimeHistory: (employee: Employee) => void;
  onChangeDepartment: (employee: Employee) => void;
  onChangeStatus: (employee: Employee) => void;
  isNewUserDialogOpen: boolean;
  onNewUserOpenChange: (open: boolean) => void;
}

export function EmployeeTabs({
  onViewProfile,
  onEdit,
  onViewOvertimeHistory,
  onChangeDepartment,
  onChangeStatus,
  isNewUserDialogOpen,
  onNewUserOpenChange
}: EmployeeTabsProps) {
  // Adapter function to convert between different parameter signatures
  const handleDepartmentChange = (employeeId: string, newDepartment: string) => {
    // Find the employee by ID
    const employee = { id: employeeId } as Employee; // We only need the ID for this case
    onChangeDepartment(employee);
  };

  return (
    <EmployeesSection
      onViewProfile={onViewProfile}
      onEdit={onEdit}
      onViewOvertimeHistory={onViewOvertimeHistory}
      onChangeDepartmentProp={handleDepartmentChange}
      onChangeStatus={onChangeStatus}
      canCreateUsers={true}
      isNewUserDialogOpen={isNewUserDialogOpen}
      setIsNewUserDialogOpen={onNewUserOpenChange}
      addEmployee={async () => {}} // Empty implementation as it's not used directly here
    />
  );
}

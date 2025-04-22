import { EmployeesSection } from "@/components/employee/EmployeesSection";
import { Employee } from "../hooks/useEmployeeManagement";

interface EmployeeTabsProps {
  onViewProfile: (employee: Employee) => void;
  onEdit: (employee: Employee) => void;
  onViewOvertimeHistory: (employee: Employee) => void;
  onChangeDepartment: (employee: Employee) => void;
  onChangeStatus: (employee: Employee) => void;
}

export function EmployeeTabs({
  onViewProfile,
  onEdit,
  onViewOvertimeHistory,
  onChangeDepartment,
  onChangeStatus
}: EmployeeTabsProps) {
  return (
    <EmployeesSection
      onViewProfile={onViewProfile}
      onEdit={onEdit}
      onViewOvertimeHistory={onViewOvertimeHistory}
      onChangeDepartment={onChangeDepartment}
      onChangeStatus={onChangeStatus}
    />
  );
}

import { useCallback } from "react";
import { Employee } from "@/pages/employee/hooks/useEmployeeManagement";

interface ActionHandlersProps {
  onViewProfile: (employee: Employee) => void;
  onEdit: (employee: Employee) => void;
  onViewOvertimeHistory: (employee: Employee) => void;
  onChangeDepartment: (employee: Employee) => void;
  onChangeStatus: (employee: Employee) => void;
}

export function useEmployeeActionHandlers({
  onViewProfile,
  onEdit,
  onViewOvertimeHistory,
  onChangeDepartment,
  onChangeStatus
}: ActionHandlersProps) {
  const handleViewProfile = useCallback((employee: Employee) => {
    onViewProfile(employee);
  }, [onViewProfile]);

  const handleEdit = useCallback((employee: Employee) => {
    onEdit(employee);
  }, [onEdit]);

  const handleViewOvertimeHistory = useCallback((employee: Employee) => {
    onViewOvertimeHistory(employee);
  }, [onViewOvertimeHistory]);

  const handleChangeDepartment = useCallback((employee: Employee) => {
    onChangeDepartment(employee);
  }, [onChangeDepartment]);

  const handleChangeStatus = useCallback((employee: Employee) => {
    onChangeStatus(employee);
  }, [onChangeStatus]);

  return {
    handleViewProfile,
    handleEdit,
    handleViewOvertimeHistory,
    handleChangeDepartment,
    handleChangeStatus
  };
}

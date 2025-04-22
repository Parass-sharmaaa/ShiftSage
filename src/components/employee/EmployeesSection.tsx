
import { Card, CardContent } from "@/components/ui/card";
import { Employee } from "@/pages/employee/hooks/useEmployeeManagement";
import { EmployeesList } from "./sections/EmployeesList";
import { EmployeeSectionHeader } from "./sections/EmployeeSectionHeader";
import { useEmployeesList } from "./hooks/useEmployeesList";
import { useCallback } from "react";

interface EmployeesSectionProps {
  onViewProfile: (employee: Employee) => void;
  onEdit: (employee: Employee) => void;
  onViewOvertimeHistory: (employee: Employee) => void;
  onChangeDepartment: (employee: Employee) => void;
  onChangeStatus: (employee: Employee) => void;
}

export function EmployeesSection({
  onViewProfile,
  onEdit,
  onViewOvertimeHistory,
  onChangeDepartment,
  onChangeStatus
}: EmployeesSectionProps) {
  const {
    users,
    isLoading,
    canCreateEmployees,
    isNewUserDialogOpen,
    setIsNewUserDialogOpen,
    handleRoleChange,
    handleDepartmentChange,
    addEmployee
  } = useEmployeesList();

  // Create direct handlers to avoid TypeScript errors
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

  // Determine if we should show the add button in the header
  const showAddButton = !isLoading && users.length > 0;

  return (
    <>
      <EmployeeSectionHeader
        canCreateUsers={canCreateEmployees}
        showAddButton={showAddButton}
        isNewUserDialogOpen={isNewUserDialogOpen}
        setIsNewUserDialogOpen={setIsNewUserDialogOpen}
        addEmployee={addEmployee}
      />

      <Card>
        <CardContent className="pt-6">
          <EmployeesList
            users={users}
            isLoading={isLoading}
            canCreateUsers={canCreateEmployees}
            isNewUserDialogOpen={isNewUserDialogOpen}
            setIsNewUserDialogOpen={setIsNewUserDialogOpen}
            addEmployee={addEmployee}
            handleRoleChange={handleRoleChange}
            handleDepartmentChange={handleDepartmentChange}
            onViewProfile={handleViewProfile}
            onEdit={handleEdit}
            onViewOvertimeHistory={handleViewOvertimeHistory}
            onChangeDepartment={handleChangeDepartment}
            onChangeStatus={handleChangeStatus}
          />
        </CardContent>
      </Card>
    </>
  );
}

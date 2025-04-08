
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Employee } from "@/pages/employee/hooks/useEmployeeManagement";
import { EmployeesList } from "./sections/EmployeesList";
import { EmployeeSectionHeader } from "./sections/EmployeeSectionHeader";
import { useEmployeesList } from "./hooks/useEmployeesList";
import { useEmployeeActionHandlers } from "./sections/EmployeeActionHandlers";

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

  const actionHandlers = useEmployeeActionHandlers({
    onViewProfile,
    onEdit,
    onViewOvertimeHistory,
    onChangeDepartment,
    onChangeStatus
  });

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
        <CardHeader>
          <CardTitle>Employee Accounts</CardTitle>
          <CardDescription>View and manage all employee accounts</CardDescription>
        </CardHeader>
        <CardContent>
          <EmployeesList
            users={users}
            isLoading={isLoading}
            canCreateUsers={canCreateEmployees}
            isNewUserDialogOpen={isNewUserDialogOpen}
            setIsNewUserDialogOpen={setIsNewUserDialogOpen}
            addEmployee={addEmployee}
            handleRoleChange={handleRoleChange}
            handleDepartmentChange={handleDepartmentChange}
            onViewProfile={actionHandlers.handleViewProfile}
            onEdit={actionHandlers.handleEdit}
            onViewOvertimeHistory={actionHandlers.handleViewOvertimeHistory}
            onChangeDepartment={actionHandlers.handleChangeDepartment}
            onChangeStatus={actionHandlers.handleChangeStatus}
          />
        </CardContent>
      </Card>
    </>
  );
}

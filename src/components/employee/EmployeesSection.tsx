import React, { useRef } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { EmployeesList } from "./sections/EmployeesList";
import { EmployeeSectionHeader } from "./sections/EmployeeSectionHeader";
import { useEmployees } from '@/contexts/employees/EmployeesContext';
import { User } from '@/types';

interface EmployeesSectionProps {
  onViewProfile: (employee: User) => void;
  onEdit: (employee: User) => void;
  onViewOvertimeHistory: (employee: User) => void;
  onChangeDepartmentProp: (employeeId: string, newDepartment: string) => void;
  onChangeStatus: (employee: User) => void;
  canCreateUsers: boolean;
  isNewUserDialogOpen: boolean;
  setIsNewUserDialogOpen: (open: boolean) => void;
  addEmployee: (employeeData: Partial<Omit<User, 'id'>> & { email: string; name: string; role: string } ) => Promise<void>;
}

export function EmployeesSection({
  onViewProfile,
  onEdit,
  onViewOvertimeHistory,
  onChangeDepartmentProp,
  onChangeStatus,
  canCreateUsers,
  isNewUserDialogOpen,
  setIsNewUserDialogOpen,
  addEmployee
}: EmployeesSectionProps) {
  const {
    employees,
    isLoading,
    hasNextPage,
    isFetchingNextPage,
  } = useEmployees();

  // Create a dummy ref in case it's still needed by some components
  const dummyRef = useRef<HTMLDivElement>(null);

  // The virtualized list in EmployeeTable now handles infinite loading
  const showAddButton = !isLoading && employees.length > 0;

  return (
    <>
      <EmployeeSectionHeader
        canCreateUsers={canCreateUsers}
        showAddButton={showAddButton}
        isNewUserDialogOpen={isNewUserDialogOpen}
        setIsNewUserDialogOpen={setIsNewUserDialogOpen}
        addEmployee={addEmployee}
      />

      <Card className="w-full">
        <CardContent className="pt-6 p-4">
          <EmployeesList
            users={employees}
            isLoading={isLoading}
            canCreateUsers={canCreateUsers}
            isNewUserDialogOpen={isNewUserDialogOpen}
            setIsNewUserDialogOpen={setIsNewUserDialogOpen}
            addEmployee={addEmployee}
            onViewProfile={onViewProfile}
            onEdit={onEdit}
            onViewOvertimeHistory={onViewOvertimeHistory}
            handleDepartmentChange={onChangeDepartmentProp}
            onChangeStatus={onChangeStatus}
            isFetchingNextPage={isFetchingNextPage}
            hasNextPage={hasNextPage}
          />
        </CardContent>
      </Card>
      
      {/* Hidden div for backward compatibility with any code that might be using it */}
      <div ref={dummyRef} style={{ display: 'none' }} />
    </>
  );
}

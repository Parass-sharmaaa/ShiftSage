
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { UserRole } from "@/types";
import { useState } from "react";
import { mockUsers } from "@/data/mockData";
import { EmployeeTable } from "./EmployeeTable";
import { toast } from "sonner";
import { AddEmployeeDialog } from "./AddEmployeeDialog";

interface Employee {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  position: string;
  status?: string;
  shift?: string;
  residency?: string;
}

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
  const [users, setUsers] = useState<Employee[]>(mockUsers as Employee[]);
  const [isNewUserDialogOpen, setIsNewUserDialogOpen] = useState(false);

  const handleRoleChange = (userId: string, newRole: UserRole) => {
    setUsers(users.map(user => 
      user.id === userId ? { ...user, role: newRole } : user
    ));
    toast.success("User role updated successfully");
  };
  
  const handleDepartmentChange = (userId: string, newDepartment: string) => {
    setUsers(users.map(user => 
      user.id === userId ? { ...user, department: newDepartment } : user
    ));
    toast.success("User department updated successfully");
  };

  const addEmployee = (employee: Employee) => {
    setUsers([...users, employee]);
  };

  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Employee Management</h1>
          <p className="text-muted-foreground">
            Manage employees, user accounts, and overtime requests
          </p>
        </div>
        
        <AddEmployeeDialog
          open={isNewUserDialogOpen}
          onOpenChange={setIsNewUserDialogOpen}
          onAddEmployee={addEmployee}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Employee Accounts</CardTitle>
          <CardDescription>View and manage all employee accounts</CardDescription>
        </CardHeader>
        <CardContent>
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
        </CardContent>
      </Card>
    </>
  );
}

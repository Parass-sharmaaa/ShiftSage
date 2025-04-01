
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { UserRole } from "@/types";
import { useState, useEffect } from "react";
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
  status: string;
  shift: string;
  residency: string;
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

  // Add logging for component lifecycle
  useEffect(() => {
    console.log('EmployeesSection mounted');
    return () => {
      console.log('EmployeesSection unmounted');
    };
  }, []);

  const handleRoleChange = (userId: string, newRole: UserRole) => {
    console.log('Handling role change:', { userId, newRole });
    setUsers(users.map(user => 
      user.id === userId ? { ...user, role: newRole } : user
    ));
    toast.success("User role updated successfully");
  };
  
  const handleDepartmentChange = (userId: string, newDepartment: string) => {
    console.log('Handling department change:', { userId, newDepartment });
    setUsers(users.map(user => 
      user.id === userId ? { ...user, department: newDepartment } : user
    ));
    toast.success("User department updated successfully");
  };

  const addEmployee = (employee: Employee) => {
    console.log('Adding new employee:', employee);
    setUsers([...users, employee]);
  };

  // Add handlers with logging for each action
  const handleViewProfile = (employee: Employee) => {
    console.log('Opening employee profile:', employee);
    try {
      onViewProfile(employee);
    } catch (error) {
      console.error('Error viewing employee profile:', error);
      toast.error('Failed to open employee profile');
    }
  };

  const handleEdit = (employee: Employee) => {
    console.log('Editing employee:', employee);
    try {
      onEdit(employee);
    } catch (error) {
      console.error('Error editing employee:', error);
      toast.error('Failed to edit employee');
    }
  };

  const handleViewOvertimeHistory = (employee: Employee) => {
    console.log('Viewing overtime history:', employee);
    try {
      onViewOvertimeHistory(employee);
    } catch (error) {
      console.error('Error viewing overtime history:', error);
      toast.error('Failed to view overtime history');
    }
  };

  const handleChangeDepartment = (employee: Employee) => {
    console.log('Changing department:', employee);
    try {
      onChangeDepartment(employee);
    } catch (error) {
      console.error('Error changing department:', error);
      toast.error('Failed to change department');
    }
  };

  const handleChangeStatus = (employee: Employee) => {
    console.log('Changing status:', employee);
    try {
      onChangeStatus(employee);
    } catch (error) {
      console.error('Error changing status:', error);
      toast.error('Failed to change status');
    }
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
            viewEmployeeProfile={handleViewProfile}
            handleEditUser={handleEdit}
            viewOvertimeHistory={handleViewOvertimeHistory}
            openChangeDepartmentDialog={handleChangeDepartment}
            openChangeStatusDialog={handleChangeStatus}
          />
        </CardContent>
      </Card>
    </>
  );
}

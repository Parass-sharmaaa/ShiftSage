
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
  const [users, setUsers] = useState<Employee[]>([]);
  const [isNewUserDialogOpen, setIsNewUserDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Add logging for component lifecycle
  useEffect(() => {
    console.log('EmployeesSection mounted');
    
    try {
      setIsLoading(true);
      // Simulate API fetch with mock data
      console.log('Fetching employee data');
      setTimeout(() => {
        setUsers(mockUsers as Employee[]);
        setIsLoading(false);
        console.log(`Loaded ${mockUsers.length} employees`);
      }, 500);
    } catch (error) {
      console.error('Error loading employee data:', error);
      toast.error('Failed to load employees');
      setIsLoading(false);
    }
    
    return () => {
      console.log('EmployeesSection unmounted');
    };
  }, []);

  const handleRoleChange = (userId: string, newRole: UserRole) => {
    try {
      console.log('Handling role change:', { userId, newRole });
      setUsers(users.map(user => 
        user.id === userId ? { ...user, role: newRole } : user
      ));
      toast.success("User role updated successfully");
    } catch (error) {
      console.error("Error changing role:", error);
      toast.error("Failed to update user role");
    }
  };
  
  const handleDepartmentChange = (userId: string, newDepartment: string) => {
    try {
      console.log('Handling department change:', { userId, newDepartment });
      setUsers(users.map(user => 
        user.id === userId ? { ...user, department: newDepartment } : user
      ));
      toast.success("User department updated successfully");
    } catch (error) {
      console.error("Error changing department:", error);
      toast.error("Failed to update department");
    }
  };

  const addEmployee = (employee: Employee) => {
    try {
      console.log('Adding new employee:', employee);
      setUsers(prev => [...prev, employee]);
      toast.success("Employee added successfully");
    } catch (error) {
      console.error("Error adding employee:", error);
      toast.error("Failed to add employee");
    }
  };

  // Add handlers with logging for each action
  const handleViewProfile = (employee: Employee) => {
    try {
      console.log('Opening employee profile:', employee);
      onViewProfile(employee);
    } catch (error) {
      console.error('Error viewing employee profile:', error);
      toast.error('Failed to open employee profile');
    }
  };

  const handleEdit = (employee: Employee) => {
    try {
      console.log('Editing employee:', employee);
      onEdit(employee);
    } catch (error) {
      console.error('Error editing employee:', error);
      toast.error('Failed to edit employee');
    }
  };

  const handleViewOvertimeHistory = (employee: Employee) => {
    try {
      console.log('Viewing overtime history:', employee);
      onViewOvertimeHistory(employee);
    } catch (error) {
      console.error('Error viewing overtime history:', error);
      toast.error('Failed to view overtime history');
    }
  };

  const handleChangeDepartment = (employee: Employee) => {
    try {
      console.log('Changing department:', employee);
      onChangeDepartment(employee);
    } catch (error) {
      console.error('Error changing department:', error);
      toast.error('Failed to change department');
    }
  };

  const handleChangeStatus = (employee: Employee) => {
    try {
      console.log('Changing status:', employee);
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

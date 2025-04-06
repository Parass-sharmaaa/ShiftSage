
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { UserRole } from "@/types";
import { useState, useEffect } from "react";
import { EmployeeTable } from "./EmployeeTable";
import { toast } from "sonner";
import { AddEmployeeDialog } from "./AddEmployeeDialog";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import { FileQuestion } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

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
  const { user } = useAuth();

  // Update this line to include 'app_owner' role
  const canCreateEmployees = user && ['app_owner', 'super_admin', 'hr'].includes(user.role);

  useEffect(() => {
    console.log('EmployeesSection mounted, current user:', user?.email, 'role:', user?.role);
    
    async function fetchEmployees() {
      try {
        setIsLoading(true);
        console.log('Fetching employee data from Supabase');
        
        let query = supabase.from('employees').select('*');
        
        if (user && user.role !== 'app_owner' && user.role !== 'super_admin') {
          if (user.role === 'hr' && user.department) {
            query = query.eq('department', user.department);
          }
        }
        
        const { data, error } = await query;
          
        if (error) {
          console.error('Error fetching employees:', error);
          throw error;
        }
        
        const employees = data?.map(emp => ({
          id: emp.id,
          name: `${emp.first_name} ${emp.last_name}`,
          email: emp.email,
          role: emp.role as UserRole,
          department: emp.department || '',
          position: emp.position || '',
          status: emp.status || 'Active',
          shift: emp.shift || '',
          residency: emp.residency || 'Resident'
        })) || [];
        
        setUsers(employees);
        console.log(`Loaded ${employees.length} employees from Supabase`);
      } catch (error) {
        console.error('Error loading employee data:', error);
        toast.error('Failed to load employees');
      } finally {
        setIsLoading(false);
      }
    }
    
    fetchEmployees();
    
    return () => {
      console.log('EmployeesSection unmounted');
    };
  }, [user]);

  const handleRoleChange = async (userId: string, newRole: UserRole) => {
    try {
      console.log('Handling role change:', { userId, newRole });
      
      const { error } = await supabase
        .from('employees')
        .update({ role: newRole })
        .eq('id', userId);
      
      if (error) throw error;
      
      setUsers(users.map(user => 
        user.id === userId ? { ...user, role: newRole } : user
      ));
      
      toast.success("User role updated successfully");
    } catch (error) {
      console.error("Error changing role:", error);
      toast.error("Failed to update user role");
    }
  };
  
  const handleDepartmentChange = async (userId: string, newDepartment: string) => {
    try {
      console.log('Handling department change:', { userId, newDepartment });
      
      const { error } = await supabase
        .from('employees')
        .update({ department: newDepartment })
        .eq('id', userId);
      
      if (error) throw error;
      
      setUsers(users.map(user => 
        user.id === userId ? { ...user, department: newDepartment } : user
      ));
      
      toast.success("User department updated successfully");
    } catch (error) {
      console.error("Error changing department:", error);
      toast.error("Failed to update department");
    }
  };

  const addEmployee = async (employee: Omit<Employee, 'id'>) => {
    try {
      console.log('Adding new employee:', employee);
      
      if (!canCreateEmployees) {
        toast.error("You don't have permission to create employees");
        return;
      }
      
      const nameParts = employee.name.split(' ');
      const firstName = nameParts[0];
      const lastName = nameParts.slice(1).join(' ');
      
      const employeeData = {
        first_name: firstName,
        last_name: lastName,
        email: employee.email,
        role: employee.role,
        department: employee.department,
        position: employee.position,
        shift: employee.shift,
        status: employee.status || 'Active',
        residency: employee.residency || 'Resident'
      };
      
      console.log('Inserting employee data:', employeeData);
      console.log('Current user:', user?.email, 'role:', user?.role);
      
      const { data, error } = await supabase
        .from('employees')
        .insert(employeeData)
        .select();
      
      if (error) {
        console.error('Supabase error details:', error);
        throw error;
      }
      
      if (data && data[0]) {
        const newEmployee: Employee = {
          id: data[0].id,
          name: employee.name,
          email: employee.email,
          role: employee.role,
          department: employee.department,
          position: employee.position,
          status: employee.status || 'Active',
          shift: employee.shift,
          residency: employee.residency || 'Resident'
        };
        
        setUsers(prev => [...prev, newEmployee]);
        toast.success("Employee added successfully");
        setIsNewUserDialogOpen(false);
      }
    } catch (error: any) {
      console.error("Error adding employee:", error);
      
      if (error?.message?.includes("row-level security policy")) {
        toast.error("Security permissions error: Unable to add employee. Please check your user role permissions.");
      } else {
        toast.error(`Failed to add employee: ${error?.message || "Unknown error"}`);
      }
    }
  };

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

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      );
    }
    
    if (users.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <FileQuestion className="h-16 w-16 text-muted-foreground mb-4" />
          <h3 className="text-xl font-semibold mb-2">No employees found</h3>
          <p className="text-muted-foreground mb-6 max-w-md">
            You haven't added any employees yet. {canCreateEmployees ? "Click the \"Add New Employee\" button to get started." : "Please contact an administrator to add employees."}
          </p>
          {canCreateEmployees && (
            <AddEmployeeDialog
              open={isNewUserDialogOpen}
              onOpenChange={setIsNewUserDialogOpen}
              onAddEmployee={addEmployee}
            />
          )}
        </div>
      );
    }
    
    return (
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
    );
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
        
        {!isLoading && users.length > 0 && canCreateEmployees && (
          <AddEmployeeDialog
            open={isNewUserDialogOpen}
            onOpenChange={setIsNewUserDialogOpen}
            onAddEmployee={addEmployee}
          />
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Employee Accounts</CardTitle>
          <CardDescription>View and manage all employee accounts</CardDescription>
        </CardHeader>
        <CardContent>
          {renderContent()}
        </CardContent>
      </Card>
    </>
  );
}

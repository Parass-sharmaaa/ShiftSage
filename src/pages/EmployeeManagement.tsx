import { useState, useCallback } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Users, Clock } from "lucide-react";
import { toast } from "sonner";

// Components
import { EmployeesSection } from "@/components/employee/EmployeesSection";
import { OvertimeSection } from "@/components/overtime/OvertimeSection";
import { EmployeeProfile } from "@/components/employee/EmployeeProfile";
import { EditEmployeeForm } from "@/components/employee/EditEmployeeForm";
import { OvertimeHistory } from "@/components/employee/OvertimeHistory";
import { ChangeDepartment } from "@/components/employee/ChangeDepartment";
import { ChangeStatus } from "@/components/employee/ChangeStatus";

// Types and mock data
import { UserRole } from "@/types";
import { mockUsers } from "@/data/mockData";

// Define Employee type with all required properties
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

const EmployeeManagement = () => {
  const [activeTab, setActiveTab] = useState("employees");
  const [isProfileDialogOpen, setIsProfileDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isOvertimeDialogOpen, setIsOvertimeDialogOpen] = useState(false);
  const [isChangeDeptDialogOpen, setIsChangeDeptDialogOpen] = useState(false);
  const [isChangeStatusDialogOpen, setIsChangeStatusDialogOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<null | Employee>(null);
  const [users, setUsers] = useState<Employee[]>(mockUsers as Employee[]);

  // Wrap dialog handlers in useCallback to prevent unnecessary re-renders
  const viewEmployeeProfile = useCallback((employee: Employee) => {
    console.log('Opening employee profile dialog:', employee);
    setSelectedEmployee(employee);
    setIsProfileDialogOpen(true);
  }, []);

  const handleEditUser = useCallback((employee: Employee) => {
    console.log('Opening edit employee dialog:', employee);
    setSelectedEmployee(employee);
    setIsEditDialogOpen(true);
  }, []);

  const viewOvertimeHistory = useCallback((employee: Employee) => {
    console.log('Opening overtime history dialog:', employee);
    setSelectedEmployee(employee);
    setIsOvertimeDialogOpen(true);
  }, []);

  const openChangeDepartmentDialog = useCallback((employee: Employee) => {
    console.log('Opening change department dialog:', employee);
    setSelectedEmployee(employee);
    setIsChangeDeptDialogOpen(true);
  }, []);

  const openChangeStatusDialog = useCallback((employee: Employee) => {
    console.log('Opening change status dialog:', employee);
    setSelectedEmployee(employee);
    setIsChangeStatusDialogOpen(true);
  }, []);

  const saveEditedUser = (updatedEmployee: Employee) => {
    console.log('Saving edited employee:', updatedEmployee);
    setUsers(users.map(user => 
      user.id === updatedEmployee.id ? updatedEmployee : user
    ));
    
    setIsEditDialogOpen(false);
    toast.success("Employee information updated successfully");
  };

  const saveDepartmentChange = (userId: string, newDepartment: string, reason: string) => {
    console.log('Saving department change:', { userId, newDepartment, reason });
    setUsers(users.map(user => 
      user.id === userId ? { ...user, department: newDepartment } : user
    ));
    setIsChangeDeptDialogOpen(false);
    toast.success(`Department changed to ${newDepartment} successfully`);
  };

  const saveStatusChange = (userId: string, newStatus: string, reason: string) => {
    console.log('Saving status change:', { userId, newStatus, reason });
    setUsers(users.map(user => 
      user.id === userId ? { ...user, status: newStatus } : user
    ));
    setIsChangeStatusDialogOpen(false);
    toast.success(`Status changed to ${newStatus} successfully`);
  };

  const deleteUser = (userId: string) => {
    console.log('Deleting user:', userId);
    if (confirm("Are you sure you want to delete this employee?")) {
      setUsers(users.filter(user => user.id !== userId));
      toast.success("Employee deleted successfully");
    }
  };

  // Safe dialog close handlers with immediate state cleanup
  const handleProfileDialogClose = (open: boolean) => {
    console.log('Profile dialog state change:', open);
    if (!open) {
      setSelectedEmployee(null);
    }
    setIsProfileDialogOpen(open);
  };

  const handleEditDialogClose = (open: boolean) => {
    console.log('Edit dialog state change:', open);
    if (!open) {
      setSelectedEmployee(null);
    }
    setIsEditDialogOpen(open);
  };

  const handleOvertimeDialogClose = (open: boolean) => {
    console.log('Overtime dialog state change:', open);
    if (!open) {
      setSelectedEmployee(null);
    }
    setIsOvertimeDialogOpen(open);
  };

  const handleChangeDeptDialogClose = (open: boolean) => {
    console.log('Change department dialog state change:', open);
    if (!open) {
      setSelectedEmployee(null);
    }
    setIsChangeDeptDialogOpen(open);
  };

  const handleChangeStatusDialogClose = (open: boolean) => {
    console.log('Change status dialog state change:', open);
    if (!open) {
      setSelectedEmployee(null);
    }
    setIsChangeStatusDialogOpen(open);
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="employees" value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full md:w-auto grid-cols-2">
          <TabsTrigger value="employees" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            <span>Employees</span>
          </TabsTrigger>
          <TabsTrigger value="overtime" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            <span>Overtime</span>
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="employees" className="mt-6">
          <EmployeesSection
            onViewProfile={viewEmployeeProfile}
            onEdit={handleEditUser}
            onViewOvertimeHistory={viewOvertimeHistory}
            onChangeDepartment={openChangeDepartmentDialog}
            onChangeStatus={openChangeStatusDialog}
          />
        </TabsContent>
        
        <TabsContent value="overtime" className="mt-6">
          <OvertimeSection />
        </TabsContent>
      </Tabs>
      
      {/* Employee Profile Dialog - Added DialogDescription for accessibility */}
      <Dialog open={isProfileDialogOpen} onOpenChange={handleProfileDialogClose}>
        <DialogContent className="sm:max-w-[900px]">
          <DialogHeader>
            <DialogTitle>Employee Profile</DialogTitle>
            <DialogDescription className="sr-only">View employee details and information</DialogDescription>
          </DialogHeader>
          {selectedEmployee && (
            <EmployeeProfile 
              employee={selectedEmployee} 
              onClose={() => handleProfileDialogClose(false)} 
            />
          )}
        </DialogContent>
      </Dialog>
      
      {/* Edit Employee Dialog - Added DialogDescription for accessibility */}
      <Dialog open={isEditDialogOpen} onOpenChange={handleEditDialogClose}>
        <DialogContent className="sm:max-w-[700px]">
          <DialogHeader>
            <DialogTitle>Edit Employee</DialogTitle>
            <DialogDescription className="sr-only">Edit employee information</DialogDescription>
          </DialogHeader>
          {selectedEmployee && (
            <EditEmployeeForm 
              employee={selectedEmployee}
              onSave={saveEditedUser}
              onCancel={() => handleEditDialogClose(false)}
            />
          )}
        </DialogContent>
      </Dialog>
      
      {/* Overtime History Dialog - Added DialogDescription for accessibility */}
      <Dialog open={isOvertimeDialogOpen} onOpenChange={handleOvertimeDialogClose}>
        <DialogContent className="sm:max-w-[900px]">
          <DialogHeader>
            <DialogTitle>Overtime History</DialogTitle>
            <DialogDescription className="sr-only">View employee's overtime history</DialogDescription>
          </DialogHeader>
          {selectedEmployee && (
            <OvertimeHistory 
              employee={selectedEmployee}
              onClose={() => handleOvertimeDialogClose(false)}
            />
          )}
        </DialogContent>
      </Dialog>
      
      {/* Change Department Dialog - Added DialogDescription for accessibility */}
      <Dialog open={isChangeDeptDialogOpen} onOpenChange={handleChangeDeptDialogClose}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Change Department</DialogTitle>
            <DialogDescription className="sr-only">Change employee's department</DialogDescription>
          </DialogHeader>
          {selectedEmployee && (
            <ChangeDepartment 
              employee={selectedEmployee}
              onSave={saveDepartmentChange}
              onCancel={() => handleChangeDeptDialogClose(false)}
            />
          )}
        </DialogContent>
      </Dialog>
      
      {/* Change Status Dialog - Added DialogDescription for accessibility */}
      <Dialog open={isChangeStatusDialogOpen} onOpenChange={handleChangeStatusDialogClose}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Change Status</DialogTitle>
            <DialogDescription className="sr-only">Change employee's status</DialogDescription>
          </DialogHeader>
          {selectedEmployee && (
            <ChangeStatus 
              employee={selectedEmployee}
              onSave={saveStatusChange}
              onCancel={() => handleChangeStatusDialogClose(false)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default EmployeeManagement;

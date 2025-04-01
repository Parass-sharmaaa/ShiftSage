
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent } from "@/components/ui/dialog";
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

// Define Employee type to match what's used in the components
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

const EmployeeManagement = () => {
  const [activeTab, setActiveTab] = useState("employees");
  const [isProfileDialogOpen, setIsProfileDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isOvertimeDialogOpen, setIsOvertimeDialogOpen] = useState(false);
  const [isChangeDeptDialogOpen, setIsChangeDeptDialogOpen] = useState(false);
  const [isChangeStatusDialogOpen, setIsChangeStatusDialogOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<null | Employee>(null);
  const [users, setUsers] = useState<Employee[]>(mockUsers as Employee[]);

  const viewEmployeeProfile = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsProfileDialogOpen(true);
  };

  const handleEditUser = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsEditDialogOpen(true);
  };

  const viewOvertimeHistory = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsOvertimeDialogOpen(true);
  };

  const openChangeDepartmentDialog = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsChangeDeptDialogOpen(true);
  };

  const openChangeStatusDialog = (employee: Employee) => {
    setSelectedEmployee(employee);
    setIsChangeStatusDialogOpen(true);
  };

  const saveEditedUser = (updatedEmployee: any) => {
    setUsers(users.map(user => 
      user.id === updatedEmployee.id ? updatedEmployee : user
    ));
    
    setIsEditDialogOpen(false);
    toast.success("Employee information updated successfully");
  };

  const saveDepartmentChange = (userId: string, newDepartment: string, reason: string) => {
    setUsers(users.map(user => 
      user.id === userId ? { ...user, department: newDepartment } : user
    ));
    setIsChangeDeptDialogOpen(false);
    toast.success(`Department changed to ${newDepartment} successfully`);
  };

  const saveStatusChange = (userId: string, newStatus: string, reason: string) => {
    setUsers(users.map(user => 
      user.id === userId ? { ...user, status: newStatus } : user
    ));
    setIsChangeStatusDialogOpen(false);
    toast.success(`Status changed to ${newStatus} successfully`);
  };

  const deleteUser = (userId: string) => {
    if (confirm("Are you sure you want to delete this employee?")) {
      setUsers(users.filter(user => user.id !== userId));
      toast.success("Employee deleted successfully");
    }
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
      
      {/* Employee Profile Dialog */}
      <Dialog open={isProfileDialogOpen} onOpenChange={setIsProfileDialogOpen}>
        <DialogContent className="sm:max-w-[900px]">
          {selectedEmployee && (
            <EmployeeProfile 
              employee={selectedEmployee} 
              onClose={() => setIsProfileDialogOpen(false)} 
            />
          )}
        </DialogContent>
      </Dialog>
      
      {/* Edit Employee Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[700px]">
          {selectedEmployee && (
            <EditEmployeeForm 
              employee={selectedEmployee}
              onSave={saveEditedUser}
              onCancel={() => setIsEditDialogOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>
      
      {/* Overtime History Dialog */}
      <Dialog open={isOvertimeDialogOpen} onOpenChange={setIsOvertimeDialogOpen}>
        <DialogContent className="sm:max-w-[900px]">
          {selectedEmployee && (
            <OvertimeHistory 
              employee={selectedEmployee}
              onClose={() => setIsOvertimeDialogOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>
      
      {/* Change Department Dialog */}
      <Dialog open={isChangeDeptDialogOpen} onOpenChange={setIsChangeDeptDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          {selectedEmployee && (
            <ChangeDepartment 
              employee={selectedEmployee}
              onSave={saveDepartmentChange}
              onCancel={() => setIsChangeDeptDialogOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>
      
      {/* Change Status Dialog */}
      <Dialog open={isChangeStatusDialogOpen} onOpenChange={setIsChangeStatusDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          {selectedEmployee && (
            <ChangeStatus 
              employee={selectedEmployee}
              onSave={saveStatusChange}
              onCancel={() => setIsChangeStatusDialogOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default EmployeeManagement;

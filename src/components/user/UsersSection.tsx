
import { useState } from "react";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { UserTable } from "./UserTable";
import { AddUserDialog } from "./AddUserDialog";
import { EditUserDialog } from "./EditUserDialog";
import { toast } from "sonner";
import { UserRole } from "@/types";
import { mockUsers } from "@/data/mockData";

// Updated User interface to include all required properties
interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  position: string;
  shift: string;
  status: string;
  residency: string;
}

export const UsersSection = () => {
  const [users, setUsers] = useState<User[]>(mockUsers as User[]);
  const [editUser, setEditUser] = useState<null | User>(null);
  const [isNewUserDialogOpen, setIsNewUserDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  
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
  
  const handleEditUser = (user: User) => {
    setEditUser(user);
    setIsEditDialogOpen(true);
  };
  
  const saveEditedUser = () => {
    if (!editUser) return;
    
    setUsers(users.map(user => 
      user.id === editUser.id ? editUser : user
    ));
    
    setIsEditDialogOpen(false);
    toast.success("User information updated successfully");
  };
  
  const createNewUser = (userData: Omit<User, 'id' | 'status' | 'residency'>) => {
    // Create new user with mock ID and default values for status and residency
    const user: User = {
      ...userData,
      id: `${Date.now()}`,
      status: 'Active',
      residency: 'Resident'
    };
    
    setUsers([...users, user]);
    setIsNewUserDialogOpen(false);
    
    toast.success("New user added successfully");
  };
  
  const deleteUser = (userId: string) => {
    if (confirm("Are you sure you want to delete this user?")) {
      setUsers(users.filter(user => user.id !== userId));
      toast.success("User deleted successfully");
    }
  };

  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">User Management</h1>
          <p className="text-muted-foreground">
            Manage user accounts and permissions
          </p>
        </div>
        
        <AddUserDialog
          open={isNewUserDialogOpen}
          onOpenChange={setIsNewUserDialogOpen}
          onAddUser={createNewUser}
        />
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>User Accounts</CardTitle>
          <CardDescription>View and manage all user accounts</CardDescription>
        </CardHeader>
        <CardContent>
          <UserTable
            users={users}
            handleRoleChange={handleRoleChange}
            handleDepartmentChange={handleDepartmentChange}
            handleEditUser={handleEditUser}
            deleteUser={deleteUser}
          />
        </CardContent>
      </Card>
      
      <EditUserDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        user={editUser}
        onUserChange={setEditUser}
        onSave={saveEditedUser}
      />
    </>
  );
};

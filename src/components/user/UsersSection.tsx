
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
import { useAuth } from "@/contexts/AuthContext";
import { FileQuestion } from "lucide-react";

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
  const { user } = useAuth();
  
  // Check if user has permission to create user accounts
  const canCreateUsers = user && ['app_owner', 'super_admin', 'hr'].includes(user.role);
  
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
    // Check if user has permission to create users
    if (!canCreateUsers) {
      toast.error("You don't have permission to create users");
      return;
    }
    
    // For HR and super_admin, enforce department restriction
    if (user && ['hr', 'super_admin'].includes(user.role) && 
        userData.department !== user.department) {
      toast.error("You can only create users for your own department/company");
      return;
    }
    
    // Create new user with mock ID and default values for status and residency
    const newUser: User = {
      ...userData,
      id: `${Date.now()}`,
      status: 'Active',
      residency: 'Resident'
    };
    
    setUsers([...users, newUser]);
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
        
        {canCreateUsers && (
          <AddUserDialog
            open={isNewUserDialogOpen}
            onOpenChange={setIsNewUserDialogOpen}
            onAddUser={createNewUser}
          />
        )}
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>User Accounts</CardTitle>
          <CardDescription>View and manage all user accounts</CardDescription>
        </CardHeader>
        <CardContent>
          {users.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <FileQuestion className="h-16 w-16 text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">No users found</h3>
              <p className="text-muted-foreground mb-6 max-w-md">
                You haven't added any users yet. {canCreateUsers ? "Click the \"Add New User\" button to get started." : "Please contact an administrator to add users."}
              </p>
            </div>
          ) : (
            <UserTable
              users={users}
              handleRoleChange={handleRoleChange}
              handleDepartmentChange={handleDepartmentChange}
              handleEditUser={handleEditUser}
              deleteUser={deleteUser}
            />
          )}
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

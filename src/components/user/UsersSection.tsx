
import { useState, useEffect } from "react";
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
import { useAuth } from "@/contexts/auth";
import { FileQuestion } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";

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
  const [users, setUsers] = useState<User[]>([]);
  const [editUser, setEditUser] = useState<null | User>(null);
  const [isNewUserDialogOpen, setIsNewUserDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();
  
  // Check if user has permission to create user accounts
  const canCreateUsers = user && ['app_owner', 'super_admin', 'hr'].includes(user.role);
  
  useEffect(() => {
    fetchUsers();
  }, [user]);

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      
      // Fetch users from profiles table where role is not 'employee'
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .not('role', 'eq', 'employee');
      
      if (error) {
        throw error;
      }
      
      const formattedUsers = data?.map(u => ({
        id: u.id,
        name: `${u.first_name} ${u.last_name}`,
        email: u.email,
        role: u.role as UserRole,
        department: u.department || '',
        position: u.position || '',
        shift: u.shift || '',
        status: u.status || 'Active',
        residency: u.residency || 'Resident'
      })) || [];
      
      setUsers(formattedUsers);
      console.log(`Loaded ${formattedUsers.length} users from Supabase`);
    } catch (error) {
      console.error('Error loading user data:', error);
      toast.error('Failed to load users');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleRoleChange = async (userId: string, newRole: UserRole) => {
    try {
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
      console.error("Error updating role:", error);
      toast.error("Failed to update user role");
    }
  };
  
  const handleDepartmentChange = async (userId: string, newDepartment: string) => {
    try {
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
      console.error("Error updating department:", error);
      toast.error("Failed to update user department");
    }
  };
  
  const handleEditUser = (user: User) => {
    setEditUser(user);
    setIsEditDialogOpen(true);
  };
  
  const saveEditedUser = async () => {
    if (!editUser) return;
    
    try {
      // Split name into first and last name
      const nameParts = editUser.name.split(' ');
      const firstName = nameParts[0];
      const lastName = nameParts.slice(1).join(' ');
      
      const { error } = await supabase
        .from('employees')
        .update({
          first_name: firstName,
          last_name: lastName,
          email: editUser.email,
          role: editUser.role,
          department: editUser.department,
          position: editUser.position,
          shift: editUser.shift,
          status: editUser.status,
          residency: editUser.residency
        })
        .eq('id', editUser.id);
      
      if (error) throw error;
      
      setUsers(users.map(user => 
        user.id === editUser.id ? editUser : user
      ));
      
      setIsEditDialogOpen(false);
      toast.success("User information updated successfully");
    } catch (error) {
      console.error("Error updating user:", error);
      toast.error("Failed to update user information");
    }
  };
  
  const createNewUser = async (userData: Omit<User, 'id'>) => {
    // Check if user has permission to create users
    if (!canCreateUsers) {
      toast.error("You don't have permission to create users");
      return;
    }
    
    try {
      // Split name into first and last name
      const nameParts = userData.name.split(' ');
      const firstName = nameParts[0];
      const lastName = nameParts.slice(1).join(' ');
      
      const newUserData = {
        first_name: firstName,
        last_name: lastName,
        email: userData.email,
        role: userData.role,
        department: userData.department,
        position: userData.position,
        shift: userData.shift,
        status: userData.status || 'Active',
        residency: userData.residency || 'Resident'
      };
      
      const { data, error } = await supabase
        .from('employees')
        .insert(newUserData)
        .select();
      
      if (error) throw error;
      
      if (data && data[0]) {
        const newUser: User = {
          id: data[0].id,
          name: userData.name,
          email: userData.email,
          role: userData.role,
          department: userData.department,
          position: userData.position,
          shift: userData.shift,
          status: userData.status || 'Active',
          residency: userData.residency || 'Resident'
        };
        
        setUsers([...users, newUser]);
        setIsNewUserDialogOpen(false);
        
        toast.success("New user added successfully");
      }
    } catch (error) {
      console.error("Error creating user:", error);
      toast.error("Failed to add new user");
    }
  };
  
  const deleteUser = async (userId: string) => {
    if (confirm("Are you sure you want to delete this user?")) {
      try {
        const { error } = await supabase
          .from('employees')
          .delete()
          .eq('id', userId);
        
        if (error) throw error;
        
        setUsers(users.filter(user => user.id !== userId));
        toast.success("User deleted successfully");
      } catch (error) {
        console.error("Error deleting user:", error);
        toast.error("Failed to delete user");
      }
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
          <h3 className="text-xl font-semibold mb-2">No users found</h3>
          <p className="text-muted-foreground mb-6 max-w-md">
            You haven't added any users yet. {canCreateUsers ? "Click the \"Add New User\" button to get started." : "Please contact an administrator to add users."}
          </p>
        </div>
      );
    }
    
    return (
      <UserTable
        users={users}
        handleRoleChange={handleRoleChange}
        handleDepartmentChange={handleDepartmentChange}
        handleEditUser={handleEditUser}
        deleteUser={deleteUser}
      />
    );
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
          {renderContent()}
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

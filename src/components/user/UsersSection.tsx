import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { EditUserDialog } from "./EditUserDialog";
import { AdminPasswordResetDialog } from "./AdminPasswordResetDialog";
import { useAuth } from "@/contexts/auth";
import { UsersSectionHeader } from "./sections/UsersSectionHeader";
import { UsersContent } from "./sections/UsersContent";
import { useUsersData } from "./hooks/useUsersData";

export const UsersSection = () => {
  const { user } = useAuth();
  const {
    users,
    editUser,
    setEditUser,
    isNewUserDialogOpen,
    setIsNewUserDialogOpen,
    isEditDialogOpen,
    setIsEditDialogOpen,
    isPasswordResetDialogOpen,
    setIsPasswordResetDialogOpen,
    passwordResetUser,
    isLoading,
    canCreateUsers,
    handleRoleChange,
    handleDepartmentChange,
    handleEditUser,
    handlePasswordReset,
    onResetPassword,
    saveEditedUser,
    createNewUser,
    deleteUser,
  } = useUsersData(user);

  return (
    <>
      <UsersSectionHeader 
        canCreateUsers={canCreateUsers}
        isNewUserDialogOpen={isNewUserDialogOpen}
        setIsNewUserDialogOpen={setIsNewUserDialogOpen}
        onAddUser={createNewUser}
      />
      
      <Card>
        <CardHeader>
          <CardTitle>User Accounts</CardTitle>
          <CardDescription>View and manage all user accounts</CardDescription>
        </CardHeader>
        <CardContent>
          <UsersContent 
            isLoading={isLoading}
            users={users}
            canCreateUsers={canCreateUsers}
            handleRoleChange={handleRoleChange}
            handleDepartmentChange={handleDepartmentChange}
            handleEditUser={handleEditUser}
            deleteUser={deleteUser}
            onResetPassword={handlePasswordReset}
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
      
      <AdminPasswordResetDialog
        open={isPasswordResetDialogOpen}
        onOpenChange={setIsPasswordResetDialogOpen}
        user={passwordResetUser}
        onResetPassword={onResetPassword}
      />
    </>
  );
};

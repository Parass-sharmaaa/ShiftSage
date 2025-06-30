import { useState } from "react";
import { useUsersFetching } from "./useUsersFetching";
import { useUserDialogs } from "./useUserDialogs";
import { useUserPermissions } from "./useUserPermissions";
import { useUserOperations } from "./useUserOperations";
import { adminPasswordResetService } from "@/services/adminPasswordResetService";
import { User } from "@/types";

export const useUsersData = (user: unknown) => {
  // Password reset dialog state
  const [isPasswordResetDialogOpen, setIsPasswordResetDialogOpen] = useState(false);
  const [passwordResetUser, setPasswordResetUser] = useState<User | null>(null);

  // Compose the smaller hooks
  const { users, setUsers, isLoading } = useUsersFetching(user);
  const { 
    editUser, 
    setEditUser, 
    isNewUserDialogOpen, 
    setIsNewUserDialogOpen, 
    isEditDialogOpen, 
    setIsEditDialogOpen,
    handleEditUser
  } = useUserDialogs();
  const { canCreateUsers } = useUserPermissions(user);
  const { 
    handleRoleChange, 
    handleDepartmentChange, 
    saveEditedUser, 
    createNewUser, 
    deleteUser 
  } = useUserOperations(users, setUsers);

  // Password reset handlers
  const handlePasswordReset = (userToReset: User) => {
    setPasswordResetUser(userToReset);
    setIsPasswordResetDialogOpen(true);
  };

  const onResetPassword = async (userId: string, newPassword: string): Promise<void> => {
    try {
      await adminPasswordResetService.resetUserPassword(userId, newPassword);
    } catch (error) {
      // Error handling is done in the service
      throw error;
    }
  };

  // Create save function that uses both dialog and operations hooks
  const onSaveEditedUser = async () => {
    const success = await saveEditedUser(editUser);
    if (success) {
      setIsEditDialogOpen(false);
    }
  };

  // Create create function that uses both dialog and operations hooks
  const onCreateNewUser = async (userData: Omit<User, 'id'>) => {
    const success = await createNewUser(userData, canCreateUsers);
    if (success) {
      setIsNewUserDialogOpen(false);
    }
  };

  // Return the combined functionality
  return {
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
    saveEditedUser: onSaveEditedUser,
    createNewUser: onCreateNewUser,
    deleteUser,
  };
};

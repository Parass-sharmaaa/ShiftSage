import { useUsersFetching } from "./useUsersFetching";
import { useUserDialogs } from "./useUserDialogs";
import { useUserPermissions } from "./useUserPermissions";
import { useUserOperations } from "./useUserOperations";
import { User } from "@/types";

export const useUsersData = (user: unknown) => {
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
    isLoading,
    canCreateUsers,
    handleRoleChange,
    handleDepartmentChange,
    handleEditUser,
    saveEditedUser: onSaveEditedUser,
    createNewUser: onCreateNewUser,
    deleteUser,
  };
};

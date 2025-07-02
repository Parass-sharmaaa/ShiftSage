import { useUserManagement } from "@/pages/user/hooks/useUserManagement";
import { UserDialogs } from "@/pages/user/components/UserDialogs";
import { UserTabs } from "@/pages/user/components/UserTabs";

const UserManagementPage = () => {
  const {
    isProfileDialogOpen,
    isEditDialogOpen,
    isChangeDeptDialogOpen,
    isChangeStatusDialogOpen,
    isPasswordResetDialogOpen,
    selectedUser,
    viewUserProfile,
    handleEditUser,
    openChangeDepartmentDialog,
    openChangeStatusDialog,
    saveEditedUser,
    saveDepartmentChange,
    saveStatusChange,
    onResetPassword,
    onResetPasswordInternal,
    handleProfileDialogClose,
    handleEditDialogClose,
    handleChangeDeptDialogClose,
    handleChangeStatusDialogClose,
    handlePasswordResetDialogClose,
    isNewUserDialogOpen,
    handleNewUserDialogClose,
    addUser,
    users
  } = useUserManagement();

  return (
    <div className="container mx-auto p-6">
      <UserTabs
        onViewProfile={viewUserProfile}
        onEdit={handleEditUser}
        onChangeStatus={openChangeStatusDialog}
        onResetPassword={onResetPassword}
        isNewUserDialogOpen={isNewUserDialogOpen}
        onNewUserOpenChange={handleNewUserDialogClose}
        addUser={addUser}
      />
      
      <UserDialogs
        isProfileDialogOpen={isProfileDialogOpen}
        isEditDialogOpen={isEditDialogOpen}
        isChangeDeptDialogOpen={isChangeDeptDialogOpen}
        isChangeStatusDialogOpen={isChangeStatusDialogOpen}
        isPasswordResetDialogOpen={isPasswordResetDialogOpen}
        selectedUser={selectedUser}
        handleProfileDialogClose={handleProfileDialogClose}
        handleEditDialogClose={handleEditDialogClose}
        handleChangeDeptDialogClose={handleChangeDeptDialogClose}
        handleChangeStatusDialogClose={handleChangeStatusDialogClose}
        handlePasswordResetDialogClose={handlePasswordResetDialogClose}
        saveEditedUser={saveEditedUser}
        saveDepartmentChange={saveDepartmentChange}
        saveStatusChange={saveStatusChange}
        onResetPasswordInternal={onResetPasswordInternal}
      />
    </div>
  );
};

export default UserManagementPage; 
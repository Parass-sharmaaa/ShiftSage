import { useEmployeeManagement } from "./hooks/useEmployeeManagement";
import { EmployeeDialogs } from "./components/EmployeeDialogs";
import { EmployeeTabs } from "./components/EmployeeTabs";

const EmployeeManagementPage = () => {
  // State variables commented out as they're not currently used
  // const { activeTab, setActiveTab } = useEmployeeManagement();
  const {
    isProfileDialogOpen,
    isEditDialogOpen,
    isOvertimeDialogOpen,
    isChangeDeptDialogOpen,
    isChangeStatusDialogOpen,
    selectedEmployee,
    viewEmployeeProfile,
    handleEditUser,
    viewOvertimeHistory,
    openChangeDepartmentDialog,
    openChangeStatusDialog,
    saveEditedUser,
    saveDepartmentChange,
    saveStatusChange,
    handleProfileDialogClose,
    handleEditDialogClose,
    handleOvertimeDialogClose,
    handleChangeDeptDialogClose,
    handleChangeStatusDialogClose,
    isNewUserDialogOpen,
    openNewUserDialog,
    handleNewUserDialogClose
  } = useEmployeeManagement();

  return (
    <div className="space-y-6">
      <EmployeeTabs
        onViewProfile={viewEmployeeProfile}
        onEdit={handleEditUser}
        onViewOvertimeHistory={viewOvertimeHistory}
        onChangeDepartment={openChangeDepartmentDialog}
        onChangeStatus={openChangeStatusDialog}
        isNewUserDialogOpen={isNewUserDialogOpen}
        onNewUserOpenChange={handleNewUserDialogClose}
      />
      
      <EmployeeDialogs
        isProfileDialogOpen={isProfileDialogOpen}
        isEditDialogOpen={isEditDialogOpen}
        isOvertimeDialogOpen={isOvertimeDialogOpen}
        isChangeDeptDialogOpen={isChangeDeptDialogOpen}
        isChangeStatusDialogOpen={isChangeStatusDialogOpen}
        selectedEmployee={selectedEmployee}
        handleProfileDialogClose={handleProfileDialogClose}
        handleEditDialogClose={handleEditDialogClose}
        handleOvertimeDialogClose={handleOvertimeDialogClose}
        handleChangeDeptDialogClose={handleChangeDeptDialogClose}
        handleChangeStatusDialogClose={handleChangeStatusDialogClose}
        saveEditedUser={saveEditedUser}
        saveDepartmentChange={saveDepartmentChange}
        saveStatusChange={saveStatusChange}
      />
    </div>
  );
};

export default EmployeeManagementPage;

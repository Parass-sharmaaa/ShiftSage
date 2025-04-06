
import { useEmployeeManagement } from "./hooks/useEmployeeManagement";
import { EmployeeDialogs } from "./components/EmployeeDialogs";
import { EmployeeTabs } from "./components/EmployeeTabs";

const EmployeeManagementPage = () => {
  const {
    activeTab,
    setActiveTab,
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
    handleChangeStatusDialogClose
  } = useEmployeeManagement();

  return (
    <div className="space-y-6">
      <EmployeeTabs
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onViewProfile={viewEmployeeProfile}
        onEdit={handleEditUser}
        onViewOvertimeHistory={viewOvertimeHistory}
        onChangeDepartment={openChangeDepartmentDialog}
        onChangeStatus={openChangeStatusDialog}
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

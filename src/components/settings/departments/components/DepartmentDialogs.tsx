
import { useState } from "react";
import { AddDepartmentDialog } from "../AddDepartmentDialog";
import { EditDepartmentDialog } from "../EditDepartmentDialog";
import { Department } from "@/types";

interface DepartmentDialogsProps {
  isAddDialogOpen: boolean;
  setIsAddDialogOpen: (open: boolean) => void;
  isEditDialogOpen: boolean;
  setIsEditDialogOpen: (open: boolean) => void;
  selectedDepartment: Department | null;
  onAdd: (department: Omit<Department, 'id'>) => Promise<boolean>;
  onEdit: (department: Department) => Promise<boolean>;
  companyId: string | null;
  isAppOwner: boolean;
}

export function DepartmentDialogs({
  isAddDialogOpen,
  setIsAddDialogOpen,
  isEditDialogOpen,
  setIsEditDialogOpen,
  selectedDepartment,
  onAdd,
  onEdit,
  companyId,
  isAppOwner
}: DepartmentDialogsProps) {
  
  const handleAdd = async (department: Omit<Department, 'id'>) => {
    const success = await onAdd(department);
    if (success) {
      setIsAddDialogOpen(false);
    }
    return success;
  };
  
  const handleEdit = async (department: Department) => {
    const success = await onEdit(department);
    if (success) {
      setIsEditDialogOpen(false);
    }
    return success;
  };

  return (
    <>
      <AddDepartmentDialog 
        open={isAddDialogOpen} 
        onOpenChange={setIsAddDialogOpen}
        onAdd={handleAdd}
        companyId={companyId}
        isAppOwner={isAppOwner}
      />
      
      {selectedDepartment && (
        <EditDepartmentDialog 
          open={isEditDialogOpen} 
          onOpenChange={setIsEditDialogOpen}
          department={selectedDepartment}
          onSave={handleEdit}
        />
      )}
    </>
  );
}

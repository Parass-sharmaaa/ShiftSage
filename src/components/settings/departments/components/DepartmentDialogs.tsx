
import { useState } from "react";
import { Department } from "@/types";
import { AddDepartmentDialog } from "../AddDepartmentDialog";
import { EditDepartmentDialog } from "../EditDepartmentDialog";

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
  const [isSubmittingAdd, setIsSubmittingAdd] = useState(false);
  const [isSubmittingEdit, setIsSubmittingEdit] = useState(false);

  const handleAdd = async (department: Omit<Department, 'id'>) => {
    setIsSubmittingAdd(true);
    try {
      const result = await onAdd(department);
      if (result) {
        setIsAddDialogOpen(false);
      }
      return result;
    } finally {
      setIsSubmittingAdd(false);
    }
  };

  const handleEdit = async (department: Department) => {
    setIsSubmittingEdit(true);
    try {
      const result = await onEdit(department);
      if (result) {
        setIsEditDialogOpen(false);
      }
      return result;
    } finally {
      setIsSubmittingEdit(false);
    }
  };

  return (
    <>
      <AddDepartmentDialog
        open={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        onAdd={handleAdd}
        companyId={companyId}
        isAppOwner={isAppOwner}
        isSubmitting={isSubmittingAdd}
      />

      {selectedDepartment && (
        <EditDepartmentDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          department={selectedDepartment}
          onSave={handleEdit}
          isSubmitting={isSubmittingEdit}
        />
      )}
    </>
  );
}

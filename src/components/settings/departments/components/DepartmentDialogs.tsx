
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
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const handleAdd = async (department: Omit<Department, 'id'>) => {
    setIsSubmitting(true);
    try {
      const success = await onAdd(department);
      if (success) {
        setIsAddDialogOpen(false);
      }
      return success;
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleEdit = async (department: Department) => {
    setIsSubmitting(true);
    try {
      const success = await onEdit(department);
      if (success) {
        setIsEditDialogOpen(false);
      }
      return success;
    } finally {
      setIsSubmitting(false);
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
        isSubmitting={isSubmitting}
      />
      
      {selectedDepartment && (
        <EditDepartmentDialog 
          open={isEditDialogOpen} 
          onOpenChange={setIsEditDialogOpen}
          department={selectedDepartment}
          onSave={handleEdit}
          isSubmitting={isSubmitting}
        />
      )}
    </>
  );
}

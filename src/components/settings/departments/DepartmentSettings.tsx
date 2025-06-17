import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useDepartmentSettings } from "./hooks/useDepartmentSettings";
import { DepartmentsList } from "./DepartmentsList";
import { DepartmentError } from "./components/DepartmentError";
import { DepartmentLoading } from "./components/DepartmentLoading";
import { DepartmentDialogs } from "./components/DepartmentDialogs";
import { DeleteDepartmentDialog } from "./components/DeleteDepartmentDialog";
import { Department } from "@/types";
import { toast } from "sonner";
import { useAuth } from "@/contexts/auth"
import logger from '@/lib/logger';

export function DepartmentSettings() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { user } = useAuth();
  const {
    departments,
    isLoading,
    error,
    companyId,
    addDepartment,
    updateDepartment,
    deleteDepartment,
    isAppOwner
  } = useDepartmentSettings();
  
  const openEditDialog = (department: Department) => {
    setSelectedDepartment(department);
    setIsEditDialogOpen(true);
  };

  const openDeleteDialog = (department: Department) => {
    setSelectedDepartment(department);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedDepartment) {
      logger.error("No department selected for deletion");
      toast.error("Error: No department selected for deletion");
      return false;
    }
    
    setIsSubmitting(true);
    logger.debug("Attempting to delete department", { departmentId: selectedDepartment.id });
    
    try {
      const success = await deleteDepartment(selectedDepartment.id);
      if (success) {
        toast.success(`Department "${selectedDepartment.name}" deleted successfully`);
        setIsDeleteDialogOpen(false);
        return true;
      } else {
        toast.error("Failed to delete department");
        return false;
      }
    } catch (error) {
      logger.error("Error in handleConfirmDelete:", error);
      toast.error("An unexpected error occurred while deleting the department");
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const canManageDepartments = user?.role === 'hr' || user?.role === 'super_admin' || isAppOwner;

  if (error) {
    return <DepartmentError error={error} />;
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-xl font-semibold mb-1">Department Management</CardTitle>
          <CardDescription className="text-sm text-muted-foreground">
            Add, edit or remove departments in your company
          </CardDescription>
        </div>
        {canManageDepartments && (
          <Button onClick={() => setIsAddDialogOpen(true)}>
            Add Department
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <DepartmentLoading />
        ) : (
          <DepartmentsList 
            departments={departments} 
            onEdit={openEditDialog} 
            onDelete={openDeleteDialog} 
          />
        )}
      </CardContent>
      
      <DepartmentDialogs
        addDialogOpen={isAddDialogOpen}
        onAddDialogOpenChange={setIsAddDialogOpen}
        onAddDepartment={addDepartment}
        companyId={companyId}
        editDialogOpen={isEditDialogOpen}
        onEditDialogOpenChange={setIsEditDialogOpen}
        selectedDepartment={selectedDepartment}
        onUpdateDepartment={updateDepartment}
        isSubmitting={isSubmitting}
      />
      
      {selectedDepartment && (
        <DeleteDepartmentDialog
          open={isDeleteDialogOpen}
          onOpenChange={setIsDeleteDialogOpen}
          departmentName={selectedDepartment.name}
          onConfirm={handleConfirmDelete}
          isSubmitting={isSubmitting}
        />
      )}
    </Card>
  );
}

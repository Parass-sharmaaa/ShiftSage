
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Department } from "@/types";
import { useDepartmentSettings } from "./hooks/useDepartmentSettings";
import { DepartmentsList } from "./DepartmentsList";
import { DepartmentDialogs } from "./components/DepartmentDialogs";
import { DepartmentError } from "./components/DepartmentError";
import { DepartmentLoading } from "./components/DepartmentLoading";
import ErrorBoundary from "@/components/common/ErrorBoundary";

export function DepartmentSettings() {
  const {
    departments,
    isLoading,
    error,
    companyId,
    addDepartment,
    updateDepartment,
    deleteDepartment,
    isSubmitting,
    isAppOwner
  } = useDepartmentSettings();

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
  
  const handleOpenAddDialog = () => {
    if (!companyId) {
      toast.error("No company available. Please create a company first.");
      return;
    }
    setIsAddDialogOpen(true);
  };
  
  const handleOpenEditDialog = (department: Department) => {
    setSelectedDepartment(department);
    setIsEditDialogOpen(true);
  };
  
  // Updated to match expected signature
  const handleDeleteDepartment = async (department: Department) => {
    if (confirm(`Are you sure you want to delete the department "${department.name}"?`)) {
      const success = await deleteDepartment(department.id);
      if (success) {
        toast.success(`Department "${department.name}" deleted successfully`);
      }
    }
  };

  if (error) {
    return <DepartmentError error={error} />;
  }

  return (
    <ErrorBoundary>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Departments</CardTitle>
            <CardDescription>Manage departments in your organization</CardDescription>
          </div>
          <Button onClick={handleOpenAddDialog} disabled={isLoading}>
            <Plus className="mr-2 h-4 w-4" />
            Add Department
          </Button>
        </CardHeader>
        
        <CardContent>
          {isLoading ? (
            <DepartmentLoading />
          ) : (
            <DepartmentsList
              departments={departments}
              onEdit={handleOpenEditDialog}
              onDelete={handleDeleteDepartment}
            />
          )}
        </CardContent>
      </Card>
      
      <DepartmentDialogs
        isAddDialogOpen={isAddDialogOpen}
        setIsAddDialogOpen={setIsAddDialogOpen}
        isEditDialogOpen={isEditDialogOpen}
        setIsEditDialogOpen={setIsEditDialogOpen}
        selectedDepartment={selectedDepartment}
        onAdd={addDepartment}
        onEdit={updateDepartment}
        companyId={companyId}
        isAppOwner={isAppOwner}
      />
    </ErrorBoundary>
  );
}

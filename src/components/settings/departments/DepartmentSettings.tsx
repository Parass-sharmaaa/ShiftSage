
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useDepartmentSettings } from "./hooks/useDepartmentSettings";
import { DepartmentsList } from "./DepartmentsList";
import { DepartmentError } from "./components/DepartmentError";
import { DepartmentLoading } from "./components/DepartmentLoading";
import { DepartmentDialogs } from "./components/DepartmentDialogs";
import { Department } from "@/types";

export function DepartmentSettings() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
  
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

  if (error) {
    return <DepartmentError error={error} />;
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Department Management</CardTitle>
          <CardDescription>
            Add, edit or remove departments in your company
          </CardDescription>
        </div>
        <Button onClick={() => setIsAddDialogOpen(true)}>
          Add Department
        </Button>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <DepartmentLoading />
        ) : (
          <DepartmentsList 
            departments={departments} 
            onEdit={openEditDialog} 
            onDelete={deleteDepartment} 
          />
        )}
      </CardContent>
      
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
    </Card>
  );
}

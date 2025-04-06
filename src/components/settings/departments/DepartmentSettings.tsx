
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { DepartmentsList } from "./DepartmentsList";
import { AddDepartmentDialog } from "./AddDepartmentDialog";
import { EditDepartmentDialog } from "./EditDepartmentDialog";
import { toast } from "sonner";
import { AlertCircle, Loader2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Department } from "@/types";

export function DepartmentSettings() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
  const [companyId, setCompanyId] = useState<string | null>(null);
  const { user } = useAuth();

  // Fetch departments based on user role and company
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Get user's company info if they are HR or Super Admin
        if (user && ['hr', 'super_admin'].includes(user.role)) {
          const { data: employeeData, error: employeeError } = await supabase
            .from('employees')
            .select('*')
            .eq('user_id', user.id)
            .single();
            
          if (employeeError) throw employeeError;
          
          // If employee has a department_id, fetch the department to get company_id
          if (employeeData.department_id) {
            // Using any type to bypass type checking for the departments table
            const { data: deptData, error: deptError } = await supabase
              .from('departments')
              .select('*')
              .eq('id', employeeData.department_id)
              .single();
              
            if (deptError) throw deptError;
            
            setCompanyId(deptData.company_id);
            
            // Now fetch departments for this company
            const { data: departmentData, error: departmentsError } = await supabase
              .from('departments')
              .select('*')
              .eq('company_id', deptData.company_id);
              
            if (departmentsError) throw departmentsError;
            
            setDepartments(departmentData as Department[]);
          }
        } else if (user && user.role === 'app_owner') {
          // App owners can see all departments from all companies
          const { data, error } = await supabase
            .from('departments')
            .select('*');
            
          if (error) throw error;
          
          setDepartments(data as Department[]);
        }
      } catch (error: any) {
        console.error('Error fetching departments:', error);
        setError(error.message || 'Failed to load departments');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchDepartments();
  }, [user]);
  
  const handleAddDepartment = async (newDepartment: Omit<Department, 'id'>) => {
    try {
      if (!companyId && user?.role !== 'app_owner') {
        toast.error('Company ID is required to add a department');
        return;
      }
      
      const { data, error } = await supabase
        .from('departments')
        .insert({
          name: newDepartment.name,
          description: newDepartment.description,
          company_id: companyId || newDepartment.company_id
        })
        .select()
        .single();
      
      if (error) throw error;
      
      setDepartments([...departments, data as Department]);
      setIsAddDialogOpen(false);
      toast.success('Department added successfully');
    } catch (error: any) {
      console.error('Error adding department:', error);
      toast.error(error.message || 'Failed to add department');
    }
  };
  
  const handleEditDepartment = async (updatedDepartment: Department) => {
    try {
      const { error } = await supabase
        .from('departments')
        .update({
          name: updatedDepartment.name,
          description: updatedDepartment.description,
        })
        .eq('id', updatedDepartment.id);
      
      if (error) throw error;
      
      setDepartments(departments.map(dept => 
        dept.id === updatedDepartment.id ? updatedDepartment : dept
      ));
      setIsEditDialogOpen(false);
      setSelectedDepartment(null);
      toast.success('Department updated successfully');
    } catch (error: any) {
      console.error('Error updating department:', error);
      toast.error(error.message || 'Failed to update department');
    }
  };
  
  const handleDeleteDepartment = async (id: string) => {
    try {
      if (confirm('Are you sure you want to delete this department? This action cannot be undone.')) {
        const { error } = await supabase
          .from('departments')
          .delete()
          .eq('id', id);
        
        if (error) throw error;
        
        setDepartments(departments.filter(dept => dept.id !== id));
        toast.success('Department deleted successfully');
      }
    } catch (error: any) {
      console.error('Error deleting department:', error);
      toast.error(error.message || 'Failed to delete department');
    }
  };
  
  const openEditDialog = (department: Department) => {
    setSelectedDepartment(department);
    setIsEditDialogOpen(true);
  };

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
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
          <div className="flex justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <DepartmentsList 
            departments={departments} 
            onEdit={openEditDialog} 
            onDelete={handleDeleteDepartment} 
          />
        )}
      </CardContent>
      
      <AddDepartmentDialog 
        open={isAddDialogOpen} 
        onOpenChange={setIsAddDialogOpen}
        onAdd={handleAddDepartment}
        companyId={companyId}
        isAppOwner={user?.role === 'app_owner'}
      />
      
      {selectedDepartment && (
        <EditDepartmentDialog 
          open={isEditDialogOpen} 
          onOpenChange={setIsEditDialogOpen}
          department={selectedDepartment}
          onSave={handleEditDepartment}
        />
      )}
    </Card>
  );
}

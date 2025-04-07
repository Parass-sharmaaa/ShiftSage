import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Department } from "@/types";
import { toast } from "sonner";

export function useDepartmentSettings() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [companyId, setCompanyId] = useState<string | null>(null);
  const { user } = useAuth();

  // Fetch departments based on user role and company
  useEffect(() => {
    if (user) {
      fetchDepartments();
    }
  }, [user]);

  const fetchDepartments = async () => {
    try {
      setIsLoading(true);
      setError(null);

      if (!user) {
        throw new Error("User is not authenticated");
      }

      console.log("Fetching departments for user role:", user.role);
      
      // Get departments
      const { data: departmentData, error: departmentsError } = await supabase
        .from('departments')
        .select('*');
        
      if (departmentsError) {
        throw departmentsError;
      }
      
      // Map snake_case DB fields to our Department type
      const mappedDepartments = (departmentData || []).map(dept => ({
        id: dept.id,
        name: dept.name,
        description: dept.description || null,
        company_id: dept.company_id,
        companyId: dept.company_id,
      })) as Department[];
      
      setDepartments(mappedDepartments);
      
      // Try to get a company ID for creating new departments
      const { data: companyData, error: companyError } = await supabase
        .from('companies')
        .select('id')
        .limit(1);
        
      if (!companyError && companyData && companyData.length > 0) {
        setCompanyId(companyData[0].id);
      }
    } catch (error: any) {
      console.error('Error fetching departments:', error);
      setError(error.message || 'Failed to load departments');
    } finally {
      setIsLoading(false);
    }
  };

  const addDepartment = async (newDepartment: Omit<Department, 'id'>) => {
    try {
      if (!user) {
        toast.error('You must be logged in to add a department');
        return false;
      }
      
      if (!companyId && !newDepartment.company_id) {
        toast.error('Company ID is required to add a department');
        return false;
      }
      
      console.log('Adding department with data:', {
        name: newDepartment.name,
        description: newDepartment.description,
        company_id: companyId || newDepartment.company_id
      });
      
      const { data, error } = await supabase
        .from('departments')
        .insert({
          name: newDepartment.name,
          description: newDepartment.description || null,
          company_id: companyId || newDepartment.company_id
        })
        .select();
      
      if (error) {
        console.error('Supabase error:', error);
        toast.error(`Failed to add department: ${error.message}`);
        return false;
      }
      
      if (!data || data.length === 0) {
        console.error('No data returned after insert');
        toast.error('Failed to add department: No data returned');
        return false;
      }
      
      // Convert from DB format to our type format
      const newDept: Department = {
        id: data[0].id,
        name: data[0].name,
        description: data[0].description || null,
        company_id: data[0].company_id,
        companyId: data[0].company_id,
      };
      
      console.log('Department added successfully:', newDept);
      setDepartments([...departments, newDept]);
      toast.success('Department added successfully');
      return true;
    } catch (error: any) {
      console.error('Error adding department:', error);
      toast.error(error.message || 'Failed to add department');
      return false;
    }
  };

  const updateDepartment = async (updatedDepartment: Department) => {
    try {
      if (!user) {
        toast.error('You must be logged in to update a department');
        return false;
      }
      
      const { error } = await supabase
        .from('departments')
        .update({
          name: updatedDepartment.name,
          description: updatedDepartment.description,
          company_id: updatedDepartment.company_id
        })
        .eq('id', updatedDepartment.id);
      
      if (error) {
        throw error;
      }
      
      setDepartments(departments.map(dept => 
        dept.id === updatedDepartment.id ? updatedDepartment : dept
      ));
      toast.success('Department updated successfully');
      return true;
    } catch (error: any) {
      console.error('Error updating department:', error);
      toast.error(error.message || 'Failed to update department');
      return false;
    }
  };

  const deleteDepartment = async (id: string) => {
    try {
      if (!user) {
        toast.error('You must be logged in to delete a department');
        return false;
      }
      
      console.log(`Attempting to delete department with ID: ${id}`);
      
      // First check if the department exists
      const { data: checkData, error: checkError } = await supabase
        .from('departments')
        .select('id, name')
        .eq('id', id)
        .single();
      
      if (checkError) {
        console.error('Error checking department:', checkError);
        toast.error('Department not found or cannot be accessed');
        return false;
      }
      
      if (!checkData) {
        console.error('Department not found');
        toast.error('Department not found');
        return false;
      }
      
      console.log(`Confirmed department exists: ${checkData.name}`);
      
      // Proceed with deletion
      const { error } = await supabase
        .from('departments')
        .delete()
        .eq('id', id);
      
      if (error) {
        console.error('Error deleting department:', error);
        toast.error(error.message || 'Failed to delete department');
        return false;
      }
      
      console.log(`Department deleted successfully: ${id}`);
      
      // Update state to remove the deleted department
      setDepartments(prev => prev.filter(dept => dept.id !== id));
      toast.success('Department deleted successfully');
      return true;
    } catch (error: any) {
      console.error('Error deleting department:', error);
      toast.error(error.message || 'An unexpected error occurred');
      return false;
    }
  };

  return {
    departments,
    isLoading,
    error,
    companyId,
    addDepartment,
    updateDepartment,
    deleteDepartment,
    isAppOwner: user?.role === 'app_owner'
  };
}

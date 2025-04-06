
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
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch departments based on user role and company
  useEffect(() => {
    fetchDepartments();
  }, [user]);

  const fetchDepartments = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Get departments
      const { data: departmentData, error: departmentsError } = await supabase
        .from('departments')
        .select('*');
        
      if (departmentsError) {
        console.error("Error fetching departments:", departmentsError);
        toast.error(`Failed to load departments: ${departmentsError.message}`);
        throw departmentsError;
      }
      
      console.log('Departments loaded:', departmentData);
      setDepartments(departmentData as Department[]);
      
      // Try to get a company ID for creating new departments
      if (user?.email) {
        const emailDomain = user.email.split('@')[1];
        
        // First try to find by domain match
        if (emailDomain) {
          const { data: domainCompany, error: domainError } = await supabase
            .from('companies')
            .select('id')
            .contains('domains', [emailDomain])
            .limit(1)
            .single();
            
          if (!domainError && domainCompany) {
            setCompanyId(domainCompany.id);
            console.log('Company ID set from domain match:', domainCompany.id);
            return;
          }
        }
      }
      
      // Default to first company if no domain match
      const { data: companyData, error: companyError } = await supabase
        .from('companies')
        .select('id')
        .limit(1);
        
      if (!companyError && companyData && companyData.length > 0) {
        setCompanyId(companyData[0].id);
        console.log('Default company ID set:', companyData[0].id);
      } else if (companyError) {
        console.error("Error fetching companies:", companyError);
        toast.error("Failed to load company information");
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
      setIsSubmitting(true);
      
      if (!newDepartment.company_id) {
        console.error("Company ID is missing");
        toast.error('Company ID is required to add a department');
        return false;
      }
      
      console.log('Adding department with data:', newDepartment);
      
      const { data, error } = await supabase
        .from('departments')
        .insert([newDepartment])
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
      
      console.log('Department added successfully:', data[0]);
      setDepartments([...departments, data[0] as Department]);
      toast.success('Department added successfully');
      return true;
    } catch (error: any) {
      console.error('Error adding department:', error);
      toast.error(error.message || 'Failed to add department');
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateDepartment = async (updatedDepartment: Department) => {
    try {
      setIsSubmitting(true);
      
      const { error } = await supabase
        .from('departments')
        .update({
          name: updatedDepartment.name,
          description: updatedDepartment.description,
        })
        .eq('id', updatedDepartment.id);
      
      if (error) {
        console.error('Error updating department:', error);
        toast.error(`Failed to update department: ${error.message}`);
        return false;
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
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteDepartment = async (id: string) => {
    try {
      setIsSubmitting(true);
      console.log(`Attempting to delete department with ID: ${id}`);
      
      // First check if the department exists
      const { data: checkData, error: checkError } = await supabase
        .from('departments')
        .select('id, name')
        .eq('id', id)
        .single();
      
      if (checkError) {
        console.error('Error checking department:', checkError);
        toast.error(`Department not found or cannot be accessed: ${checkError.message}`);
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
        toast.error(`Failed to delete department: ${error.message}`);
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
    } finally {
      setIsSubmitting(false);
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
    isSubmitting,
    isAppOwner: user?.role === 'app_owner' || user?.role === 'super_admin'
  };
}

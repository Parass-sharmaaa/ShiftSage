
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
    fetchDepartments();
  }, [user]);

  const fetchDepartments = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Get user's company info if they are HR or Super Admin
      if (user && ['hr', 'super_admin'].includes(user.role)) {
        // For super_admin, we don't need to filter by department
        if (user.role === 'super_admin') {
          // Super admins can see all departments in their company
          const { data: companyData, error: companyError } = await supabase
            .from('companies')
            .select('id')
            .limit(1);
            
          if (companyError) throw companyError;
          
          if (companyData && companyData.length > 0) {
            const companyId = companyData[0].id;
            setCompanyId(companyId);
            
            // Fetch all departments for this company
            const { data: departmentData, error: departmentsError } = await supabase
              .from('departments')
              .select('*')
              .eq('company_id', companyId);
              
            if (departmentsError) throw departmentsError;
            
            setDepartments(departmentData as Department[]);
          }
        } else if (user.role === 'hr') {
          // For HR, they may have a department association
          const { data: employeeData, error: employeeError } = await supabase
            .from('employees')
            .select('*')
            .eq('user_id', user.id)
            .single();
            
          if (employeeError) {
            // If no employee record, try to get company from another source
            const { data: companyData, error: companyError } = await supabase
              .from('companies')
              .select('id')
              .limit(1);
              
            if (companyError) throw companyError;
            
            if (companyData && companyData.length > 0) {
              const companyId = companyData[0].id;
              setCompanyId(companyId);
              
              // Fetch all departments for this company
              const { data: departmentData, error: departmentsError } = await supabase
                .from('departments')
                .select('*')
                .eq('company_id', companyId);
                
              if (departmentsError) throw departmentsError;
              
              setDepartments(departmentData as Department[]);
            }
            return;
          }
          
          // If employee has a department_id, fetch the department to get company_id
          if (employeeData.department_id) {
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
          } else {
            // HR without a department_id
            const { data: companyData, error: companyError } = await supabase
              .from('companies')
              .select('id')
              .limit(1);
              
            if (companyError) throw companyError;
            
            if (companyData && companyData.length > 0) {
              const companyId = companyData[0].id;
              setCompanyId(companyId);
              
              // Fetch all departments for this company
              const { data: departmentData, error: departmentsError } = await supabase
                .from('departments')
                .select('*')
                .eq('company_id', companyId);
                
              if (departmentsError) throw departmentsError;
              
              setDepartments(departmentData as Department[]);
            }
          }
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

  const addDepartment = async (newDepartment: Omit<Department, 'id'>) => {
    try {
      if (!companyId && user?.role !== 'app_owner' && !newDepartment.company_id) {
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
        .select()
        .single();
      
      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }
      
      console.log('Department added successfully:', data);
      setDepartments([...departments, data as Department]);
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
      const confirmDelete = confirm('Are you sure you want to delete this department? This action cannot be undone.');
      if (confirmDelete) {
        const { error } = await supabase
          .from('departments')
          .delete()
          .eq('id', id);
        
        if (error) throw error;
        
        setDepartments(departments.filter(dept => dept.id !== id));
        toast.success('Department deleted successfully');
        return true;
      }
      return false;
    } catch (error: any) {
      console.error('Error deleting department:', error);
      toast.error(error.message || 'Failed to delete department');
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

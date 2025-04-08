
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/auth";

interface DepartmentSelectorProps {
  department: string;
  onChange: (value: string) => void;
}

export const DepartmentSelector = ({ department, onChange }: DepartmentSelectorProps) => {
  const [departments, setDepartments] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();
  
  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      setIsLoading(true);
      let query = supabase.from('departments').select('name');
      
      // Filter by company_id if available
      if (user?.companyId) {
        query = query.eq('company_id', user.companyId);
      }
      
      query = query.order('name');
      
      const { data, error } = await query;
          
      if (error) throw error;
      
      if (data && data.length > 0) {
        const deptNames = data.map(dept => dept.name);
        setDepartments(deptNames);
      }

      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching departments:', error);
      setIsLoading(false);
    }
  };

  return (
    <Select value={department} onValueChange={(value) => onChange(value)}>
      <SelectTrigger className="w-[180px]" disabled={isLoading}>
        <SelectValue placeholder={isLoading ? "Loading..." : "Select department"} />
      </SelectTrigger>
      <SelectContent>
        {departments.length > 0 ? (
          departments.map((dept) => (
            <SelectItem key={dept} value={dept}>{dept}</SelectItem>
          ))
        ) : (
          <SelectItem value="no-departments">No departments found</SelectItem>
        )}
      </SelectContent>
    </Select>
  );
};

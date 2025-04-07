
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

interface DepartmentSelectorProps {
  department: string;
  onChange: (value: string) => void;
}

export const DepartmentSelector = ({ department, onChange }: DepartmentSelectorProps) => {
  const [departments, setDepartments] = useState<string[]>([]);
  
  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      const { data, error } = await supabase
        .from('departments')
        .select('name')
        .order('name');
          
      if (error) throw error;
      
      if (data && data.length > 0) {
        const deptNames = data.map(dept => dept.name);
        setDepartments(deptNames);
      }
    } catch (error) {
      console.error('Error fetching departments:', error);
    }
  };

  return (
    <Select value={department} onValueChange={(value) => onChange(value)}>
      <SelectTrigger className="w-[180px]">
        <SelectValue placeholder="Select department" />
      </SelectTrigger>
      <SelectContent>
        {departments.map((dept) => (
          <SelectItem key={dept} value={dept}>{dept}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

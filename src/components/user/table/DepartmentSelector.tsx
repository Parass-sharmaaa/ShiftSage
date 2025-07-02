import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/auth";

interface DepartmentSelectorProps {
  department: string;
  onChange: (newDepartment: string) => void;
}

export function DepartmentSelector({ department, onChange }: DepartmentSelectorProps) {
  const [departments, setDepartments] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    const fetchDepartments = async () => {
      if (!user?.companyId) return;
      
      try {
        const { data, error } = await supabase
          .from('departments')
          .select('name')
          .eq('company_id', user.companyId)
          .order('name');

        if (error) throw error;
        
        const departmentNames = data?.map(dept => dept.name) || [];
        setDepartments(departmentNames);
      } catch (error) {
        console.error('Error fetching departments:', error);
        setDepartments([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDepartments();
  }, [user?.companyId]);

  const displayDepartment = department || "Unassigned";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 justify-between font-normal text-left"
          disabled={isLoading}
        >
          <span className="truncate">{displayDepartment}</span>
          <ChevronDown className="h-4 w-4 ml-2 flex-shrink-0" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-48">
        <DropdownMenuItem onClick={() => onChange("")}>
          Unassigned
        </DropdownMenuItem>
        {departments.map((dept) => (
          <DropdownMenuItem 
            key={dept} 
            onClick={() => onChange(dept)}
          >
            {dept}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
} 
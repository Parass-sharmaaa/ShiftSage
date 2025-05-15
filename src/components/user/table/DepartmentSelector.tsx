import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/auth";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Info } from "lucide-react"
import logger from '@/lib/logger';

interface DepartmentSelectorProps {
  department: string;
  onChange: (value: string) => void;
}

export const DepartmentSelector = ({ department, onChange }: DepartmentSelectorProps) => {
  const [departments, setDepartments] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const { user } = useAuth();

  const fetchDepartments = useCallback(async () => {
    try {
      setIsLoading(true);
      setHasError(false);
      let query = supabase.from('departments').select('name').eq('is_del', 'N');
      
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
      logger.error('Error fetching departments:', error);
      setIsLoading(false);
      setHasError(true);
    }
  }, [user]);

  useEffect(() => {
    fetchDepartments();
  }, [fetchDepartments]);

  const effectiveDepartment = department === "" ? "no-department" : department;

  return (
    <div className="flex items-center gap-2">
      <Select value={effectiveDepartment} onValueChange={(value) => onChange(value)}>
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
      
      {hasError && (
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-amber-500">
              <Info className="h-4 w-4" />
              <span className="sr-only">Department load error</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80 p-4">
            <div className="space-y-2">
              <h4 className="font-medium">Failed to load departments</h4>
              <p className="text-sm text-muted-foreground">
                There was a problem loading departments from the database. The selection may be unavailable or outdated.
              </p>
              <Button size="sm" onClick={fetchDepartments}>Retry</Button>
            </div>
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
};
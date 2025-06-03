import * as React from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDepartments } from "@/hooks/useQueryHooks";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Info, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";

interface DepartmentSelectorProps {
  department: string;
  onChange: (value: string) => void;
}

// Fixed label for empty department value
const UNASSIGNED_DEPT = "Unassigned";

export const DepartmentSelector = React.memo(function DepartmentSelector({ 
  department, 
  onChange 
}: DepartmentSelectorProps) {
  const { data: departments = [], isLoading, error, refetch } = useDepartments();
  const [availableDepartments, setAvailableDepartments] = useState<string[]>([]);
  const hasError = !!error;

  // Process the current department and ensure it's a valid option
  // This handles situations where an employee has a department not in the departments list
  const effectiveDepartment = React.useMemo(() => {
    if (!department || department === "" || department === "null" || department === "undefined") {
      return UNASSIGNED_DEPT;
    }
    return department;
  }, [department]);

  // Ensure the current department is in the options list
  useEffect(() => {
    if (departments) {
      const deptList = [...departments];
      
      // Add unassigned option if not already present
      if (!deptList.includes(UNASSIGNED_DEPT)) {
        deptList.unshift(UNASSIGNED_DEPT);
      }
      
      // Add the current department if it's not in the list (data consistency)
      if (effectiveDepartment !== UNASSIGNED_DEPT && !deptList.includes(effectiveDepartment)) {
        deptList.push(effectiveDepartment);
      }
      
      setAvailableDepartments(deptList);
    }
  }, [departments, effectiveDepartment]);

  // Handler for value change
  const handleDepartmentChange = (newValue: string) => {
    // If user selects the "Unassigned" option, send empty string to backend
    const valueToSend = newValue === UNASSIGNED_DEPT ? "" : newValue;
    onChange(valueToSend);
  };

  return (
    <div className="flex items-center gap-2">
      <Select 
        value={effectiveDepartment} 
        onValueChange={handleDepartmentChange}
        disabled={isLoading}
      >
        <SelectTrigger className="w-[180px] bg-background text-foreground">
          <SelectValue placeholder="Select department" />
        </SelectTrigger>
        <SelectContent>
          {availableDepartments.length > 0 ? (
            availableDepartments.map((dept) => (
              <SelectItem key={dept} value={dept}>{dept}</SelectItem>
            ))
          ) : (
            <SelectItem value={UNASSIGNED_DEPT}>{UNASSIGNED_DEPT}</SelectItem>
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
              <Button size="sm" onClick={() => refetch()}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Retry
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
});
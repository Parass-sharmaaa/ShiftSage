import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue, SelectGroup, SelectLabel } from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { useDebounce } from "@/hooks/useDebounce";
import { useSearchableInfiniteEmployees } from "@/hooks/useQueryHooks";
import { User, UserRole } from "@/types";

interface EmployeeSearchSelectProps {
  value: string;
  onChange: (employee: User | null) => void;
  userRole?: UserRole;
  userDepartment?: string[];
  overtimeStats?: Record<string, number>;
  disabled?: boolean;
  open?: boolean;
}

// Separate component for employee list item to avoid hook in loop issue
const EmployeeListItem = React.memo(({ 
  emp, 
  isLast, 
  lastEmployeeRef, 
  formatEmployeeId 
}: { 
  emp: User; 
  isLast: boolean; 
  lastEmployeeRef: (node: HTMLDivElement | null) => void;
  formatEmployeeId: (emp: User) => string;
}) => {
  return (
    <div key={emp.id} ref={isLast ? lastEmployeeRef : null}>
      <SelectItem value={emp.id} className="px-3 py-3 pl-10">
        <div className="flex items-center gap-2 w-full">
          <span className="font-mono text-xs text-muted-foreground bg-muted px-2 py-1 rounded min-w-[60px] text-left">{formatEmployeeId(emp)}</span>
          <span className="font-small break-words whitespace-normal max-w-xs">{emp.name}</span>
        </div>
      </SelectItem>
    </div>
  );
});

EmployeeListItem.displayName = 'EmployeeListItem';

export function EmployeeSearchSelect({ 
  value, 
  onChange, 
  userRole,
  userDepartment,
  overtimeStats = {},
  disabled = false,
  open = false
}: EmployeeSearchSelectProps) {
  const [employeeSearch, setEmployeeSearch] = useState("");
  const debouncedSearch = useDebounce(employeeSearch, 300);
  
  // Sanitize search query to prevent injection
  const sanitizedSearch = useMemo(() => {
    if (!debouncedSearch) return '';
    // Remove characters that could be used for SQL injection
    // eslint-disable-next-line no-useless-escape
    return debouncedSearch.replace(/[\\;'\"=*%<>(){}[\]`~!@#$^&]/g, '');
  }, [debouncedSearch]);

  // Helper function to format employee ID for display
  const formatEmployeeId = useCallback((emp: User) => {
    return emp?.employee_id ? String(emp.employee_id) : '-';
  }, []);

  // Use searchable infinite query for employees with pagination and server-side search
  const {
    data: infiniteEmployeesData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    status: employeesStatus,
    refetch: refetchEmployees,
    isRefetching
  } = useSearchableInfiniteEmployees({
    department: userRole === "department_head" ? userDepartment : undefined,
    searchQuery: sanitizedSearch,
    pageSize: 50,
    enabled: open,
    sortField: 'name',
    sortDirection: 'asc'
  });

  // Merge all pages of employees into a single array
  const employees = useMemo(() => {
    if (!infiniteEmployeesData) return [];
    return infiniteEmployeesData.pages.flatMap(page => page.employees || []);
  }, [infiniteEmployeesData]);

  // Get the selected employee
  const selectedEmployee = useMemo(() => {
    return employees.find(emp => emp.id === value) || null;
  }, [employees, value]);

  // Filter employees based on search query
  const filteredEmployees = useMemo(() => {
    if (!sanitizedSearch || !employees) return employees || [];
    const query = sanitizedSearch.toLowerCase();
    return employees.filter(emp => {
      const name = (emp.name || `${emp.firstName || ''} ${emp.lastName || ''}`).toLowerCase();
      const email = (emp.email || '').toLowerCase();
      const empId = formatEmployeeId(emp).toLowerCase();
      return name.includes(query) || email.includes(query) || empId.includes(query);
    });
  }, [employees, sanitizedSearch, formatEmployeeId]);

  // Group filtered employees by department for display
  const groupedEmployees = useMemo(() => {
    if (!filteredEmployees || filteredEmployees.length === 0) return {};
    return filteredEmployees.reduce((acc, employee) => {
      const departments = Array.isArray(employee.department) 
        ? employee.department 
        : typeof employee.department === 'string' 
          ? [employee.department] 
          : ['Undefined Department'];
      departments.forEach(dept => {
        if (!acc[dept]) {
          acc[dept] = [];
        }
        acc[dept].push(employee);
      });
      return acc;
    }, {} as Record<string, User[]>);
  }, [filteredEmployees]);

  // Stable refetch callback
  const handleRefetchEmployees = useCallback(() => {
    refetchEmployees();
  }, [refetchEmployees]);

  // Reset search when the search query changes
  useEffect(() => {
    if (sanitizedSearch !== debouncedSearch) return;
    handleRefetchEmployees();
  }, [sanitizedSearch, debouncedSearch, handleRefetchEmployees]);

  // Observer for intersection with last employee item
  const observer = useRef<IntersectionObserver | null>(null);
  const lastEmployeeRef = useCallback((node: HTMLDivElement | null) => {
    if (isFetchingNextPage) return;
    
    // Only create a new observer if we don't have one
    if (!observer.current) {
      observer.current = new IntersectionObserver(entries => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      }, {
        rootMargin: '10px', // Trigger slightly before element is visible
        threshold: 0.1 // Only need small portion visible
      });
    }
    
    // Disconnect previous observations but reuse the observer
    if (observer.current) {
      observer.current.disconnect();
      if (node) {
        observer.current.observe(node);
      }
    }
  }, [isFetchingNextPage, fetchNextPage, hasNextPage]);

  // Cleanup observer on unmount
  useEffect(() => {
    return () => {
      if (observer.current) {
        observer.current.disconnect();
        observer.current = null;
      }
    };
  }, []);

  return (
    <div>
      <label className="block mb-2 text-sm font-medium">Employee</label>
      <Select
        value={value}
        onValueChange={(value) => {
          const employee = employees.find(emp => emp.id === value);
          onChange(employee || null);
        }}
        disabled={disabled}
      >
        <SelectTrigger className="w-full h-11">
          <SelectValue placeholder="Select employee...">
            {selectedEmployee && (
              <div className="flex items-center justify-between w-full">
                <span className="flex items-center gap-2">
                  <span className="font-mono text-xs text-muted-foreground bg-muted px-2 py-1 rounded min-w-[60px] text-left">{formatEmployeeId(selectedEmployee)}</span>
                  <span className="truncate">{selectedEmployee.firstName || ''} {selectedEmployee.lastName || ''}</span>
                </span>
                {overtimeStats && (
                  <span className="ml-2 text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                    {(overtimeStats[selectedEmployee.id] || 0).toFixed(1)}h this month
                  </span>
                )}
              </div>
            )}
          </SelectValue>
        </SelectTrigger>
        
        <SelectContent className="max-h-[350px] overflow-y-auto scrollbar-hide">
          {/* Search bar at the top of the dropdown */}
          <div className="sticky top-0 z-10 bg-background p-3 border-b shadow-sm">
            <Input
              placeholder="Search employees by name, ID or email..."
              value={employeeSearch}
              onChange={e => setEmployeeSearch(e.target.value)}
              className="w-full h-9"
            />
          </div>

          {employeesStatus === "pending" || isRefetching ? (
            <div className="flex items-center justify-center p-6">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
              <span className="ml-2 text-sm text-muted-foreground">Searching employees...</span>
            </div>
          ) : Object.keys(groupedEmployees).length === 0 ? (
            <div className="p-6 text-center text-muted-foreground text-sm">
              {employeeSearch ? "No employees match your search" : "No employees found"}
            </div>
          ) : (
            <div className="max-h-[250px] overflow-y-auto">
              {Object.entries(groupedEmployees).map(([department, empList]) => (
                <SelectGroup key={department}>
                  <SelectLabel className="text-xs font-semibold text-muted-foreground px-3 py-2 bg-muted/50">
                    {department} ({empList.length})
                  </SelectLabel>
                  {empList.map((emp, index) => {
                    const isLast = index === empList.length - 1 && 
                                   department === Object.keys(groupedEmployees)[Object.keys(groupedEmployees).length - 1];
                    
                    return (
                      <EmployeeListItem
                        key={emp.id}
                        emp={emp}
                        isLast={isLast}
                        lastEmployeeRef={lastEmployeeRef}
                        formatEmployeeId={formatEmployeeId}
                      />
                    );
                  })}
                </SelectGroup>
              ))}
            </div>
          )}
          
          {isFetchingNextPage && (
            <div className="flex items-center justify-center p-3 border-t bg-muted/30">
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
              <span className="text-sm">Loading more...</span>
            </div>
          )}
        </SelectContent>
      </Select>
    </div>
  );
}
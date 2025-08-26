import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Users, Building, ChevronDown, ChevronRight, User } from 'lucide-react';
import { EmployeeSelectionListProps, Employee, DepartmentGroup } from '@/types/shifts';
import { calculateDepartmentSelectionState, getDeptSelectionState, DeptSelectionState } from '@/utils/shiftUtils';
import { SHIFT_LABELS } from '@/constants/ui';
import { EmployeeStatus } from '@/contexts/employees/EmployeesContext';

/**
 * Employee row component with checkbox selection
 */
const EmployeeRow = React.memo<{
  employee: Employee;
  isSelected: boolean;
  onToggle: (employeeId: string) => void;
}>(({ employee, isSelected, onToggle }) => {
  const handleToggle = React.useCallback(() => {
    onToggle(employee.id);
  }, [employee.id, onToggle]);

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case EmployeeStatus.ACTIVE.toLowerCase():
        return <Badge className="bg-green-600 hover:bg-green-700">Active</Badge>;
      case EmployeeStatus.INACTIVE.toLowerCase():
        return <Badge className="bg-red-600 hover:bg-red-700">Inactive</Badge>;
      case EmployeeStatus.SUSPENDED.toLowerCase():
        return <Badge className="bg-yellow-600 hover:bg-yellow-700">Suspended</Badge>;
      case EmployeeStatus.TERMINATED.toLowerCase():
        return <Badge className="bg-gray-600 hover:bg-gray-700">Terminated</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div
      className="flex items-center space-x-3 p-2 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
      onClick={handleToggle}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleToggle();
        }
      }}
      aria-label={`Select ${employee.name} (${employee.position})`}
    >
      <Checkbox
        checked={isSelected}
        onCheckedChange={handleToggle}
        onClick={(e) => e.stopPropagation()}
        aria-label={`Select ${employee.name}`}
      />
      
      <div className="flex items-center space-x-2 flex-1">
        <User className="h-4 w-4 text-muted-foreground" />
        <div className="flex-1">
          <div className="font-medium">{employee.name}</div>
          <div className="text-sm text-muted-foreground">
            {employee.position}
          </div>
        </div>
        {getStatusBadge(employee.status)}
      </div>
    </div>
  );
});

/**
 * Department section component with expand/collapse functionality
 */
const DepartmentSection = React.memo<{
  department: DepartmentGroup;
  selectedEmployees: Set<string>;
  onToggleEmployee: (employeeId: string) => void;
  onToggleDepartment: (departmentName: string) => void;
  expanded: boolean;
  onToggleExpand: () => void;
}>(({ 
  department,
  selectedEmployees,
  onToggleEmployee,
  onToggleDepartment,
  expanded,
  onToggleExpand
}) => {
  const selectionState = calculateDepartmentSelectionState(
    department,
    selectedEmployees
  );

  const deptState: DeptSelectionState = React.useMemo(() => {
    const ids = department.employees.map(e => e.id);
    return getDeptSelectionState(ids, selectedEmployees);
  }, [department.employees, selectedEmployees]);

  const handleDepartmentToggle = React.useCallback(() => {
    onToggleDepartment(department.department);
  }, [department.department, onToggleDepartment]);

  const handleToggleExpansion = React.useCallback(() => {
    onToggleExpand();
  }, [onToggleExpand]);

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Checkbox
              checked={deptState === 'checked'}
              ref={(ref) => {
                if (ref) {
                  (ref as unknown as HTMLInputElement).indeterminate = deptState === 'indeterminate';
                }
              }}
              onCheckedChange={handleDepartmentToggle}
              aria-label={`Select all employees in ${department.department}`}
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={handleToggleExpansion}
              className="p-0 h-auto"
              aria-label={`${expanded ? 'Collapse' : 'Expand'} ${department.department} department`}
            >
              {expanded ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </Button>
            <div className="flex items-center space-x-2">
              <Building className="h-4 w-4 text-muted-foreground" />
              <CardTitle className="text-lg">{department.department}</CardTitle>
              <Badge variant="secondary" className="ml-2">
                {selectionState.employeeCount} {selectionState.employeeCount === 1 ? 'employee' : 'employees'}
              </Badge>
            </div>
          </div>
          
          {selectionState.selectedCount > 0 && (
            <Badge variant="default" className="text-xs">
              {selectionState.selectedCount} selected
            </Badge>
          )}
        </div>
      </CardHeader>
      
      {expanded && (
        <CardContent className="pt-0">
          <div className="space-y-2">
            {department.employees.map((employee) => (
              <EmployeeRow
                key={employee.id}
                employee={employee}
                isSelected={selectedEmployees.has(employee.id)}
                onToggle={onToggleEmployee}
              />
            ))}
          </div>
        </CardContent>
      )}
    </Card>
  );
});

/**
 * Employee selection list component with department grouping
 */
export const EmployeeSelectionList = React.memo<EmployeeSelectionListProps>(({ 
  departmentGroups,
  selectedEmployees,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  selectedDepartments,
  isLoading,
  onToggleEmployee,
  onToggleDepartment,
  // Unused in this simplified list but kept in props contract for compatibility
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  isDepartmentFullySelected,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  isDepartmentPartiallySelected,
  expandedMap: controlledExpandedMap,
  onToggleExpand
}) => {
  // Track expanded state per department locally when uncontrolled
  const [uncontrolledExpandedMap, setUncontrolledExpandedMap] = useState<Record<string, boolean>>({});
  const expandedMap = controlledExpandedMap ?? uncontrolledExpandedMap;

  const toggleExpand = React.useCallback((deptName: string) => {
    if (onToggleExpand) {
      onToggleExpand(deptName);
    } else {
      setUncontrolledExpandedMap(prev => ({
        ...prev,
        [deptName]: !(prev[deptName] !== false)
      }));
    }
  }, [onToggleExpand]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-6 w-32" />
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (departmentGroups.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <Users className="h-16 w-16 text-muted-foreground mb-4" />
        <h3 className="text-xl font-semibold mb-2">{SHIFT_LABELS.NO_EMPLOYEES_FOUND}</h3>
        <p className="text-muted-foreground max-w-md">
          {SHIFT_LABELS.NO_EMPLOYEES_DESCRIPTION}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {departmentGroups.map((department) => (
        <DepartmentSection
          key={department.department}
          department={department}
          selectedEmployees={selectedEmployees}
          onToggleEmployee={onToggleEmployee}
          onToggleDepartment={onToggleDepartment}
          expanded={expandedMap[department.department] !== false}
          onToggleExpand={() => toggleExpand(department.department)}
        />
      ))}
    </div>
  );
});

EmployeeSelectionList.displayName = 'EmployeeSelectionList'; 
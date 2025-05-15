import { memo, useState, useMemo, useEffect, useRef } from "react"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { User } from "@/types"
import { User as UserIcon, Search, Building2, ChevronDown } from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { EmployeeSkeletonList } from "@/components/ui/skeleton-list"
import logger from '@/lib/logger'

interface EmployeeSelectProps {
  employees: User[];
  shifts?: { id: string; name: string; startTime: string; endTime: string }[];
  selectedEmployeeId: string;
  selectedEmployeeName?: string;
  selectedShift?: string;
  onEmployeeSelect: (employeeId: string, employeeName: string) => void;
  onShiftSelect?: (shiftId: string) => void;
  isManager?: boolean;
  isLoading?: boolean;
}

export const EmployeeSelect = memo(function EmployeeSelect({
  employees,
  selectedEmployeeId,
  selectedEmployeeName,
  // selectedShift and onShiftSelect are available in props but not used in this component
  onEmployeeSelect,
  isManager = false,
  isLoading = false
}: EmployeeSelectProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const [dropdownWidth, setDropdownWidth] = useState<number | undefined>(undefined);

  useEffect(() => {
    if (open && triggerRef.current) {
      setDropdownWidth(triggerRef.current.offsetWidth);
    }
  }, [open]);

  // Group employees by department
  const groupedEmployees = useMemo(() => {
    const groups: Record<string, User[]> = {}
    employees.forEach(employee => {
      const department = employee.department || "Other"
      if (!groups[department]) {
        groups[department] = []
      }
      groups[department].push(employee)
    })
    return groups
  }, [employees])

  // Filter employees based on search query
  const filteredGroups = useMemo(() => {
    const filtered: Record<string, User[]> = {}
    Object.entries(groupedEmployees).forEach(([department, deptEmployees]) => {
      const filteredEmployees = deptEmployees.filter(employee => {
        const employeeName = employee.name || `${employee.firstName || ''} ${employee.lastName || ''}`.trim();
        return (
          employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          employee.position?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          employee.department?.toLowerCase().includes(searchQuery.toLowerCase())
        );
      })
      if (filteredEmployees.length > 0) {
        filtered[department] = filteredEmployees
      }
    })
    return filtered
  }, [groupedEmployees, searchQuery])

  // Check if the selected employee exists in the current employees list
  useEffect(() => {
    if (selectedEmployeeId && employees.length > 0) {
      const employeeExists = employees.some(emp => emp.id === selectedEmployeeId);
      if (!employeeExists) {
        onEmployeeSelect(selectedEmployeeId, '');
      }
    }
  }, [employees, selectedEmployeeId, onEmployeeSelect, groupedEmployees]);

  // Handle employee selection
  const handleEmployeeSelect = (employeeId: string) => {
    const employee = employees.find(emp => emp.id === employeeId);
    if (employee) {
      const employeeName = employee.name || `${employee.firstName || ''} ${employee.lastName || ''}`.trim();
      onEmployeeSelect(employeeId, employeeName);
    } else {
      onEmployeeSelect(employeeId, '');
    }
    setOpen(false);
  };

  // Get selected employee name for display
  const selectedEmployee = employees.find(emp => emp.id === selectedEmployeeId);
  // Use prop selectedEmployeeName if provided, otherwise compute
  const displayEmployeeName = typeof selectedEmployeeName !== 'undefined'
    ? selectedEmployeeName
    : (selectedEmployee ? selectedEmployee.name || `${selectedEmployee.firstName || ''} ${selectedEmployee.lastName || ''}`.trim() : '');

  // Debug information about employees - use logger instead of console.log to avoid excessive logging
  useEffect(() => {
    const departmentCount = Object.keys(groupedEmployees).length;
    
    logger.debug('[EmployeeSelect] Component mounted with employees', { count: employees.length });
    logger.debug('[EmployeeSelect] Department groups', { count: departmentCount });
    logger.debug('[EmployeeSelect] Selected employee ID', { selectedEmployeeId });
  }, [employees.length, groupedEmployees, selectedEmployeeId]);
  
  return (
    <div className="space-y-2">
      <Label htmlFor="employee">
        {isManager ? "Select Employee" : "Employee"}
      </Label>
      {isLoading ? (
        <div className="mt-2">
          <EmployeeSkeletonList count={3} />
        </div>
      ) : (
        <>
          {/* Debug display of employees - will be removed later */}
          <div className="mb-4 p-2 bg-amber-50 border border-amber-200 rounded text-xs">
            <p className="font-semibold">Debugging Info:</p>
            <p>Total Employees: {employees.length}</p>
            <p>Departments: {Object.keys(groupedEmployees).join(', ')}</p>
            <p>Selected ID: {selectedEmployeeId || 'None'}</p>
          </div>
      
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <button
                ref={triggerRef}
                type="button"
                className="w-full flex items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                aria-haspopup="listbox"
                aria-expanded={open}
                id="employee"
              >
                <span className={displayEmployeeName ? '' : 'text-muted-foreground'}>
                  {displayEmployeeName || 'Select employee'}
                </span>
                <ChevronDown className="ml-2 h-4 w-4 opacity-50" />
              </button>
            </PopoverTrigger>
            <PopoverContent
              align="start"
              style={dropdownWidth ? { width: dropdownWidth } : {}}
              className="p-0 mt-2 border bg-background rounded-md shadow-lg max-h-[400px] overflow-y-auto z-50"
            >
              <div className="sticky top-0 z-10 bg-background p-2 border-b">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search employees..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-8"
                    autoFocus
                  />
                </div>
              </div>
              <div className="max-h-[340px] overflow-y-auto pr-1">
                {Object.entries(filteredGroups).length > 0 ? (
                  Object.entries(filteredGroups).map(([department, deptEmployees]) => (
                    <div key={department}>
                      <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground flex items-center gap-2 bg-muted/40">
                        <Building2 className="h-4 w-4" />
                        {department}
                      </div>
                      {deptEmployees.map((employee) => {
                        const employeeName = employee.name || `${employee.firstName || ''} ${employee.lastName || ''}`.trim();
                        return (
                          <button
                            key={employee.id}
                            type="button"
                            className={`w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent focus:bg-accent rounded transition-colors ${selectedEmployeeId === employee.id ? 'bg-accent font-semibold' : ''}`}
                            onClick={() => handleEmployeeSelect(employee.id)}
                            tabIndex={0}
                            role="option"
                            aria-selected={selectedEmployeeId === employee.id}
                          >
                            <UserIcon className="h-4 w-4 text-muted-foreground" />
                            <span>
                              {employeeName}
                              {employee.position ? ` - ${employee.position}` : ''}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ))
                ) : (
                  <div className="p-2 text-sm text-muted-foreground text-center">
                    {employees.length === 0 ? (
                      "No employees available"
                    ) : (
                      "No employees match your search"
                    )}
                  </div>
                )}
              </div>
            </PopoverContent>
          </Popover>
          
          {/* List all employees for debugging */}
          <div className="mt-4 p-2 bg-gray-50 border border-gray-200 rounded text-xs overflow-auto max-h-[200px]">
            <p className="font-semibold mb-2">All Employees:</p>
            <ul className="space-y-1">
              {employees.map(emp => (
                <li key={emp.id}>
                  ID: {emp.id} - {emp.name || `${emp.firstName || ''} ${emp.lastName || ''}`.trim()} ({emp.department || 'No Department'})
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  )
});

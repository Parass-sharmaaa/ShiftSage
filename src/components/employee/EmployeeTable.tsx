
import { useState, useMemo } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { UserRole } from "@/types";
import { getStatusBadge } from "@/utils/statusUtils";
import { Badge } from "@/components/ui/badge";
import { Edit, MoreHorizontal, Move, Clock, ToggleRight, User, ArrowUpDown } from "lucide-react";
import { RoleSelector } from "@/components/user/table/RoleSelector";
import { DepartmentSelector } from "@/components/user/table/DepartmentSelector";

interface Employee {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  position: string;
  status?: string;
  shift?: string;
  residency?: string;
}

type SortField = 'name' | 'email' | 'role' | 'department' | 'position' | 'status' | 'residency';
type SortDirection = 'asc' | 'desc';

interface EmployeeTableProps {
  employees: Employee[];
  handleRoleChange: (userId: string, newRole: UserRole) => void;
  handleDepartmentChange: (userId: string, newDepartment: string) => void;
  viewEmployeeProfile: (employee: Employee) => void;
  handleEditUser: (employee: Employee) => void;
  viewOvertimeHistory: (employee: Employee) => void;
  openChangeDepartmentDialog: (employee: Employee) => void;
  openChangeStatusDialog: (employee: Employee) => void;
}

export function EmployeeTable({
  employees,
  handleRoleChange,
  handleDepartmentChange,
  viewEmployeeProfile,
  handleEditUser,
  viewOvertimeHistory,
  openChangeDepartmentDialog,
  openChangeStatusDialog
}: EmployeeTableProps) {
  // Add sorting state
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  
  // Handle sort toggle
  const toggleSort = (field: SortField) => {
    if (field === sortField) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };
  
  // Sort employees based on current sort field and direction
  const sortedEmployees = useMemo(() => {
    return [...employees].sort((a, b) => {
      const aValue = a[sortField] || '';
      const bValue = b[sortField] || '';
      
      const comparison = typeof aValue === 'string' && typeof bValue === 'string'
        ? aValue.localeCompare(bValue)
        : String(aValue).localeCompare(String(bValue));
      
      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [employees, sortField, sortDirection]);
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead onClick={() => toggleSort('name')} className="cursor-pointer hover:bg-muted">
            <div className="flex items-center">
              Name
              {sortField === 'name' && (
                <ArrowUpDown className="ml-2 h-4 w-4" />
              )}
            </div>
          </TableHead>
          <TableHead onClick={() => toggleSort('email')} className="cursor-pointer hover:bg-muted">
            <div className="flex items-center">
              Email
              {sortField === 'email' && (
                <ArrowUpDown className="ml-2 h-4 w-4" />
              )}
            </div>
          </TableHead>
          <TableHead onClick={() => toggleSort('role')} className="cursor-pointer hover:bg-muted">
            <div className="flex items-center">
              Role
              {sortField === 'role' && (
                <ArrowUpDown className="ml-2 h-4 w-4" />
              )}
            </div>
          </TableHead>
          <TableHead onClick={() => toggleSort('department')} className="cursor-pointer hover:bg-muted">
            <div className="flex items-center">
              Department
              {sortField === 'department' && (
                <ArrowUpDown className="ml-2 h-4 w-4" />
              )}
            </div>
          </TableHead>
          <TableHead onClick={() => toggleSort('position')} className="cursor-pointer hover:bg-muted">
            <div className="flex items-center">
              Position
              {sortField === 'position' && (
                <ArrowUpDown className="ml-2 h-4 w-4" />
              )}
            </div>
          </TableHead>
          <TableHead onClick={() => toggleSort('status')} className="cursor-pointer hover:bg-muted">
            <div className="flex items-center">
              Status
              {sortField === 'status' && (
                <ArrowUpDown className="ml-2 h-4 w-4" />
              )}
            </div>
          </TableHead>
          <TableHead onClick={() => toggleSort('residency')} className="cursor-pointer hover:bg-muted">
            <div className="flex items-center">
              Residency
              {sortField === 'residency' && (
                <ArrowUpDown className="ml-2 h-4 w-4" />
              )}
            </div>
          </TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sortedEmployees.map(employee => (
          <TableRow key={employee.id}>
            <TableCell className="font-medium">
              <div className="flex items-center gap-2">
                <Avatar className="h-8 w-8">
                  <AvatarFallback>
                    {employee.name && employee.name.length > 0 ? employee.name.charAt(0) : '?'}
                  </AvatarFallback>
                </Avatar>
                {employee.name}
              </div>
            </TableCell>
            <TableCell>{employee.email}</TableCell>
            <TableCell>
              <RoleSelector 
                role={employee.role} 
                onChange={(value: UserRole) => handleRoleChange(employee.id, value)}
              />
            </TableCell>
            <TableCell>
              <DepartmentSelector
                department={employee.department || "no-department"}
                onChange={(value) => handleDepartmentChange(employee.id, value)}
              />
            </TableCell>
            <TableCell>{employee.position}</TableCell>
            <TableCell>
              {getStatusBadge(employee.status || 'Active')}
            </TableCell>
            <TableCell>
              {employee.residency === 'Resident' ? (
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                  Resident
                </Badge>
              ) : employee.residency === 'Non-Resident' ? (
                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                  Non-Resident
                </Badge>
              ) : (
                <Badge variant="outline" className="bg-gray-50 text-gray-500 border-gray-200">
                  Unknown
                </Badge>
              )}
            </TableCell>
            <TableCell>
              <div className="flex items-center gap-2">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreHorizontal className="h-4 w-4" />
                      <span className="sr-only">Open menu</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => viewEmployeeProfile(employee)}>
                      <User className="mr-2 h-4 w-4" />
                      View Profile
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleEditUser(employee)}>
                      <Edit className="mr-2 h-4 w-4" />
                      Edit employee
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => viewOvertimeHistory(employee)}>
                      <Clock className="mr-2 h-4 w-4" />
                      View overtime history
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => openChangeDepartmentDialog(employee)}>
                      <Move className="mr-2 h-4 w-4" />
                      Change department
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => openChangeStatusDialog(employee)}>
                      <ToggleRight className="mr-2 h-4 w-4" />
                      Change status
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

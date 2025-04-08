
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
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
import { Edit, MoreHorizontal, Move, Clock, ToggleRight, User } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { departments } from "@/data/staticData";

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
  const [dbDepartments, setDbDepartments] = useState<string[]>([]);
  const [dbShifts, setDbShifts] = useState<string[]>([]);
  const [dbStatuses, setDbStatuses] = useState<string[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch departments
      const { data: deptsData, error: deptsError } = await supabase
        .from('departments')
        .select('name')
        .order('name');
      
      if (deptsError) {
        console.error("Error fetching departments:", deptsError);
      } else if (deptsData && deptsData.length > 0) {
        setDbDepartments(deptsData.map(dept => dept.name));
      }
      
      // Fetch shifts
      const { data: shiftsData, error: shiftsError } = await supabase
        .from('shifts')
        .select('name')
        .order('name');
      
      if (shiftsError) {
        console.error("Error fetching shifts:", shiftsError);
      } else if (shiftsData && shiftsData.length > 0) {
        setDbShifts(shiftsData.map(shift => shift.name));
      }
      
      // Fetch status values from actual employee records
      const { data: statusData, error: statusError } = await supabase
        .from('employees')
        .select('status')
        .not('status', 'is', null)
        .order('status');
      
      if (statusError) {
        console.error("Error fetching statuses:", statusError);
      } else if (statusData && statusData.length > 0) {
        // Extract unique statuses
        const uniqueStatuses = [...new Set(statusData.map(item => item.status))];
        setDbStatuses(uniqueStatuses);
      }
    } catch (error) {
      console.error("Error in fetchData:", error);
    }
  };

  const departmentsToUse = dbDepartments.length > 0 ? dbDepartments : departments;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Email</TableHead>
          <TableHead>Role</TableHead>
          <TableHead>Department</TableHead>
          <TableHead>Position</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {employees.map(employee => (
          <TableRow key={employee.id}>
            <TableCell className="font-medium">
              <div className="flex items-center gap-2">
                <Avatar className="h-8 w-8">
                  <AvatarFallback>{employee.name.charAt(0)}</AvatarFallback>
                </Avatar>
                {employee.name}
              </div>
            </TableCell>
            <TableCell>{employee.email}</TableCell>
            <TableCell>
              <Select 
                value={employee.role} 
                onValueChange={(value: UserRole) => handleRoleChange(employee.id, value)}
              >
                <SelectTrigger className="w-[220px] h-8">
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent className="min-w-[220px]">
                  <SelectItem value="employee">Employee</SelectItem>
                  <SelectItem value="department_head">Department Head</SelectItem>
                  <SelectItem value="plant_manager">Plant Manager</SelectItem>
                  <SelectItem value="hr">HR</SelectItem>
                  <SelectItem value="super_admin">Super Admin</SelectItem>
                  <SelectItem value="app_owner">App Owner</SelectItem>
                </SelectContent>
              </Select>
            </TableCell>
            <TableCell>
              <Select
                value={employee.department}
                onValueChange={(value) => handleDepartmentChange(employee.id, value)}
              >
                <SelectTrigger className="w-[220px] h-8">
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent className="min-w-[220px]">
                  {departmentsToUse.map(dept => (
                    <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </TableCell>
            <TableCell>{employee.position}</TableCell>
            <TableCell>
              {getStatusBadge(employee.status || 'Active')}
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

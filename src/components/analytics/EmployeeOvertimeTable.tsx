import React, { useMemo } from "react"
import { DataTable, DataTableColumn } from "@/components/ui/DataTable"
import { DepartmentComparison } from "@/types"
import { useAuth } from "@/contexts/auth"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { User as UserIcon, Calendar, Clock, Building2 } from "lucide-react"

export interface EmployeeOvertimeRow extends Record<string, unknown> {
  employeeName: string
  employeeId: string
  month: string
  hoursWorked: number
  department: string
}

interface EmployeeOvertimeTableProps {
  data: DepartmentComparison[]
  isLoading?: boolean
  className?: string
}

export function EmployeeOvertimeTable({ 
  data, 
  isLoading = false, 
  className 
}: EmployeeOvertimeTableProps) {
  const { user } = useAuth()

  // Helper function to generate employee ID if not available from database
  const generateEmployeeId = (employeeName: string): string => {
    const nameParts = employeeName.split(/\s+/);
    const firstInitial = nameParts[0]?.charAt(0) || '';
    const lastPart = nameParts[nameParts.length - 1] || '';
    const randomDigits = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    
    return (firstInitial + lastPart.slice(0, 3)).toUpperCase().padEnd(4, '0') + randomDigits;
  };

  // Transform data for the Employee Overtime Data Table
  const employeeTableData = useMemo<EmployeeOvertimeRow[]>(() => {
    if (!data?.length) return []

    const tableRows: EmployeeOvertimeRow[] = []
    const currentMonth = new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })

    if (user?.role === "department_head" && user.department && Array.isArray(user.department)) {
      // Collect employeeBreakdown from all departments the user manages
      user.department.forEach(userDeptName => {
        const deptSpecificData = data.find(d => d.department === userDeptName)
        if (deptSpecificData && deptSpecificData.employeeBreakdown) {
          deptSpecificData.employeeBreakdown.forEach(emp => {
            // Use actual employee_id from database or fallback to generated ID if not available
            const employeeId = emp.employee_id || generateEmployeeId(emp.name);
            
            tableRows.push({
              employeeName: emp.name,
              employeeId: employeeId,
              month: currentMonth,
              hoursWorked: emp.hours,
              department: deptSpecificData.department
            })
          })
        }
      })
    } else {
      // For other roles or if user.department is not an array (e.g. single admin view)
      // Flatten all employeeBreakdowns from the input data
      data.forEach(deptData => {
        if (deptData.employeeBreakdown) {
          deptData.employeeBreakdown.forEach(emp => {
            // Use actual employee_id from database or fallback to generated ID if not available
            const employeeId = emp.employee_id || generateEmployeeId(emp.name);
            
            tableRows.push({
              employeeName: emp.name,
              employeeId: employeeId,
              month: currentMonth,
              hoursWorked: emp.hours,
              department: deptData.department
            })
          })
        }
      })
    }

    return tableRows
  }, [data, user])

  // Define columns for the data table
  const columns: DataTableColumn<EmployeeOvertimeRow>[] = [
    {
      key: 'employeeName',
      header: 'Employee Name',
      sortable: true,
      searchable: true,
      className: 'text-left',
      render: (value, row) => {
        const getInitials = (name: string): string => {
          if (!name) return '?';
          const names = name.trim().split(' ');
          if (names.length === 1) return names[0].charAt(0).toUpperCase();
          return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
        };

        return (
          <div className="flex items-center space-x-3">
            <Avatar className="h-10 w-10 flex-shrink-0 ring-2 ring-background border-2 border-border">
              <AvatarFallback className="bg-gradient-to-br from-blue-100 to-blue-200 text-blue-700 font-semibold">
                {getInitials(String(value))}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col min-w-0">
              <span className="font-semibold text-foreground truncate">{String(value)}</span>
              <span className="text-sm text-muted-foreground truncate">
                ID: {String(row.employeeId)}
              </span>
            </div>
          </div>
        );
      },
      exportRender: (value) => String(value)
    },
    {
      key: 'employeeId',
      header: 'Employee ID',
      sortable: true,
      searchable: true,
      hidden: true, // Hide this since it's shown in the employee name column
      render: (value) => (
        <div className="text-center text-muted-foreground font-mono text-sm font-medium">
          {String(value)}
        </div>
      ),
      exportRender: (value) => String(value)
    },
    {
      key: 'month',
      header: 'Month',
      sortable: true,
      searchable: true,
      render: (value) => (
        <div className="text-center font-medium">
          <div className="flex items-center justify-center gap-1">
            <Calendar className="h-3 w-3 text-muted-foreground" />
            {String(value)}
          </div>
        </div>
      ),
      exportRender: (value) => String(value)
    },
    {
      key: 'hoursWorked',
      header: 'Hours Worked',
      sortable: true,
      searchable: false,
      render: (value) => (
        <div className="text-center">
          <Badge variant="secondary" className="px-3 py-1.5 bg-blue-50 text-blue-700 border-blue-200 font-semibold">
            <Clock className="h-3 w-3 mr-1" />
            {Number(value).toFixed(1)}h
          </Badge>
        </div>
      ),
      exportRender: (value) => Number(value).toFixed(1)
    },
    {
      key: 'department',
      header: 'Department',
      sortable: true,
      searchable: true,
      render: (value) => (
        <div className="text-center">
          <Badge variant="outline" className="bg-gray-50 text-gray-600 border-gray-200 whitespace-normal">
            <Building2 className="h-3 w-3 mr-1" />
            {String(value)}
          </Badge>
        </div>
      ),
      exportRender: (value) => String(value)
    }
  ]

  return (
    <DataTable
      data={employeeTableData}
      columns={columns}
      title="Employee Overtime Data"
      isLoading={isLoading}
      className={className}
      config={{
        searchPlaceholder: "Search by name, ID, department, or month...",
        defaultSortField: 'hoursWorked',
        defaultSortDirection: 'desc',
        rowsPerPage: 10,
        showSearch: true,
        showExport: true,
        showPagination: true,
        exportFilename: 'employee_overtime_data'
      }}
    />
  )
}

export default EmployeeOvertimeTable 
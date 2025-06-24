import React, { useMemo } from "react"
import { DataTable, DataTableColumn } from "@/components/ui/DataTable"
import { DepartmentComparison } from "@/types"
import { useAuth } from "@/contexts/auth"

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
      className: 'font-medium'
    },
    {
      key: 'employeeId',
      header: 'Employee ID',
      sortable: true,
      searchable: true,
      className: 'text-muted-foreground font-mono text-sm'
    },
    {
      key: 'month',
      header: 'Month',
      sortable: true,
      searchable: true,
      className: 'text-sm'
    },
    {
      key: 'hoursWorked',
      header: 'Hours Worked',
      sortable: true,
      className: 'text-right font-semibold',
      render: (value: number) => `${value.toFixed(1)}h`,
      exportRender: (value: number) => value.toFixed(1)
    },
    {
      key: 'department',
      header: 'Department',
      sortable: true,
      searchable: true,
      className: 'text-sm'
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
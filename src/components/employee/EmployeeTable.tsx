import React, { useCallback, useMemo } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge, BadgeProps } from "@/components/ui/badge";
import { Edit, MoreHorizontal, Clock, ToggleRight, User as UserIcon } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";

import { DataTable, DataTableColumn } from "@/components/ui/DataTable";
import { User } from "@/types";
import { StatusBadge, getStatusColor } from "@/utils/statusUtils";

interface EmployeeTableProps {
  // ✅ FIXED: Restore proper User[] type for type safety
  data: User[];
  isLoading: boolean;
  handleDepartmentChange: (employeeId: string, newDepartment: string) => void;
  viewEmployeeProfile: (employee: User) => void;
  handleEditUser: (employee: User) => void;
  viewOvertimeHistory: (employee: User) => void;
  openChangeStatusDialog: (employee: User) => void;
  isReadOnly?: boolean; // Hide action buttons when true
}

export const EmployeeTable = React.memo(function EmployeeTable({
  // ✅ NEW: Use props instead of hook
  data: employees = [],
  isLoading,
  viewEmployeeProfile,
  handleEditUser,
  viewOvertimeHistory,
  openChangeStatusDialog,
  isReadOnly = false
}: EmployeeTableProps) {
  // ✅ REMOVED: useAllEmployees hook - now using props
  // const { data: employees = [], isLoading, refetch } = useAllEmployees({ enabled: true });

  const getInitials = useCallback((name: string): string => {
    if (!name) return '?';
    const names = name.trim().split(' ');
    if (names.length === 1) return names[0].charAt(0).toUpperCase();
    return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
  }, []);


  const columns: DataTableColumn<User>[] = useMemo(() => [
    {
      key: 'name',
      header: 'Employee',
      sortable: true,
      searchable: true,
      className: 'text-left',
      render: (value, row) => (
        <div className="flex items-center space-x-3">
          <Avatar className="h-10 w-10 flex-shrink-0 ring-2 ring-background border-2 border-border">
            <AvatarFallback className="bg-gradient-to-br from-blue-100 to-blue-200 text-blue-700 font-semibold">
              {getInitials(String(value || ''))}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col min-w-0">
            <span className="font-semibold text-foreground truncate" title={String(value || '')}>
              {String(value || '')}
            </span>
            <span className="text-sm text-muted-foreground truncate">
              ID: {row.employee_id || `EMP-${row.id.slice(0, 8)}`}
            </span>
          </div>
        </div>
      )
    },
    {
      key: 'employee_id',
      header: 'Employee ID',
      sortable: true,
      searchable: true,
      hidden: true, // Hide column from UI but keep it searchable
      render: (value, row) => row.employee_id || `EMP-${row.id.slice(0, 8)}`
    },
    {
      key: 'department',
      header: 'Department',
      sortable: true,
      searchable: true,
      render: (value) => (
        <div className="text-center">
          <Badge variant="outline" className={`whitespace-normal ${getStatusColor('neutral', 'light')}`}>
            {String(value || "All Departments")}
          </Badge>
        </div>
      )
    },
    {
      key: 'position',
      header: 'Position',
      sortable: true,
      searchable: true,
      render: (value) => (
        <div className="text-center font-medium text-sm">
          {String(value || '-')}
        </div>
      )
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      searchable: true,
      render: (value) => {
        return (
          <div className="text-center">
            <StatusBadge 
              status={String(value || '')}
              className="font-medium"
            />
          </div>
        );
      }
    },
    // Only show Actions column if not in read-only mode
    ...(isReadOnly ? [] : [{
      key: 'id',
      header: 'Actions',
      sortable: false,
      render: (_, row) => (
        <div className="flex justify-center">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Open menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[160px]">
              <DropdownMenuItem onClick={() => viewEmployeeProfile(row)} className="cursor-pointer">
                <UserIcon className="mr-2 h-4 w-4 text-blue-600" />
                View Profile
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleEditUser(row)} className="cursor-pointer">
                <Edit className="mr-2 h-4 w-4 text-green-600" />
                Edit Employee
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => viewOvertimeHistory(row)} className="cursor-pointer">
                <Clock className="mr-2 h-4 w-4 text-yellow-600" />
                Overtime History
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => openChangeStatusDialog(row)} className="cursor-pointer">
                <ToggleRight className="mr-2 h-4 w-4 text-gray-500" />
                Change Status
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )
    }])
  ], [getInitials, viewEmployeeProfile, handleEditUser, viewOvertimeHistory, openChangeStatusDialog, isReadOnly]);

  return (
    <div className="rounded-lg border bg-card">
      <DataTable
        data={employees}
        columns={columns}
        title="System Employees"
        isLoading={isLoading}
        config={{
          searchPlaceholder: "Search by name, employee ID, department, or position...",
          defaultSortField: 'name',
          defaultSortDirection: 'asc',
          rowsPerPage: 10,
          showSearch: true,
          showColumnVisibility: true,
          showExport: true,
          showRefresh: true,
          emptyStateMessage: "No employees found",
          noSearchResultsMessage: "No employees match your search criteria",
          exportFilename: 'employees'
        }}
        // ✅ REMOVED: onRefresh with refetch - no longer needed
        // onRefresh={async () => { await refetch(); return; }}
      />
    </div>
  );
});

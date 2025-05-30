import React, { useCallback } from "react";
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
import { User } from "@/types";
import { Badge, BadgeProps } from "@/components/ui/badge";
import { Edit, MoreHorizontal, Clock, ToggleRight, User as UserIcon, ArrowUpDown } from "lucide-react";
import { DepartmentSelector } from "@/components/user/table/DepartmentSelector";
import { useEmployees } from "@/contexts/employees/EmployeesContext";
import { FixedSizeList as List } from 'react-window';
import InfiniteLoader from 'react-window-infinite-loader';
import { debounce } from 'lodash';

type SortDirection = 'asc' | 'desc';

interface EmployeeTableProps {
  handleDepartmentChange: (employeeId: string, newDepartment: string) => void;
  viewEmployeeProfile: (employee: User) => void;
  handleEditUser: (employee: User) => void;
  viewOvertimeHistory: (employee: User) => void;
  openChangeStatusDialog: (employee: User) => void;
}

// Define column widths as constants for consistency with more generous sizing
const COL_WIDTHS = {
  name: 320,         // Significantly increased width for full names
  department: 'flex-1',   // Let department grow
  position: 'flex-1',     // Let position grow
  status: 140,       // Increased width for status
  actions: 80        // Slightly increased for actions
};

// Define total table width for better usage of space
const TOTAL_WIDTH = '100%';  // Use full available width

// Define flex properties for columns to ensure proper spacing
const COL_FLEX = {
  name: 'flex-none',         // Don't grow or shrink
  middle: 'flex-1',          // Let middle columns grow to fill space
  actions: 'flex-none ml-auto' // Don't grow or shrink, push to right
};

export const EmployeeTable = React.memo(function EmployeeTable({
  handleDepartmentChange,
  viewEmployeeProfile,
  handleEditUser,
  viewOvertimeHistory,
  openChangeStatusDialog
}: EmployeeTableProps) {
  const { 
    employees, 
    sortField: contextSortField, 
    sortDirection: contextSortDirection, 
    setSort,
    hasNextPage,
    fetchNextPage
  } = useEmployees();
  
  // Create a debounced version of fetchNextPage
  const debouncedFetchNextPage = useCallback(
    debounce(() => {
      if (hasNextPage) {
        fetchNextPage();
      }
    }, 300),
    [hasNextPage, fetchNextPage]
  );

  // Set up for infinite loader
  const itemCount = hasNextPage ? employees.length + 1 : employees.length;
  const loadMoreItems = useCallback((startIndex: number, stopIndex: number): Promise<void> => {
    if (startIndex >= employees.length - 10) {
      debouncedFetchNextPage();
      return Promise.resolve();
    }
    return Promise.resolve();
  }, [employees.length, debouncedFetchNextPage]);
  
  const isItemLoaded = useCallback((index: number) => {
    return !hasNextPage || index < employees.length;
  }, [hasNextPage, employees.length]);

  const toggleSort = useCallback((field: string) => {
    const newDirection = contextSortField === field && contextSortDirection === 'asc' ? 'desc' : 'asc';
    setSort(field, newDirection);
  }, [contextSortField, contextSortDirection, setSort]);

  // Standardize status badge styling to ensure consistency
  const getStatusBadge = useCallback((status: string): BadgeProps['variant'] => {
    switch (status?.toLowerCase()) {
      case "active":
        return "default";  // Always use default style for active status
      case "on_leave":
        return "outline";
      case "terminated":
        return "destructive";
      default:
        return "secondary";
    }
  }, []);
  
  // Row renderer for virtualized list
  const rowRenderer = useCallback(({ index, style }: { index: number; style: React.CSSProperties }) => {
    if (!isItemLoaded(index)) {
      // Loading row placeholder
      return (
        <div style={{ ...style, width: '100%' }} className="flex items-center justify-center py-4 border-b border-gray-200 bg-background">
          <div className="animate-pulse flex space-x-4 w-full">
            <div className="rounded-full bg-slate-200 dark:bg-slate-700 h-10 w-10"></div>
            <div className="flex-1 space-y-2 py-1">
              <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded"></div>
              <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div>
            </div>
          </div>
        </div>
      );
    }
    
    const employee = employees[index];
    // Ensure we have a safe department value (never null/undefined)
    const safeDepartment = employee.department || "";
    
    return (
      <div style={{ ...style, width: '100%' }} className="border-b border-gray-200 hover:bg-muted/50 bg-background">
        <div className="flex items-center h-full">
          {/* Name Column - Left aligned */}
          <div style={{ width: COL_WIDTHS.name, minWidth: COL_WIDTHS.name }} className={`pl-4 pr-2 flex items-center ${COL_FLEX.name}`}>
            <Avatar className="h-8 w-8 mr-3 flex-shrink-0">
              <AvatarFallback>
                {employee.name && employee.name.length > 0 ? employee.name.charAt(0).toUpperCase() : '?'}
              </AvatarFallback>
            </Avatar>
            <span className="font-medium overflow-ellipsis overflow-hidden whitespace-nowrap" title={employee.name}>
              {employee.name}
            </span>
          </div>
          
          {/* Middle columns that can grow/shrink */}
          <div className={`flex ${COL_FLEX.middle}`}>
            {/* Department Column */}
            <div className="px-2 flex-1">
              <DepartmentSelector
                department={safeDepartment}
                onChange={(newDepartment) => {
                  handleDepartmentChange(employee.id, newDepartment);
                }}
              />
            </div>
            
            {/* Position Column */}
            <div className="px-2 truncate flex-1">
              {employee.position}
            </div>
            
            {/* Status Column */}
            <div style={{ width: COL_WIDTHS.status, minWidth: COL_WIDTHS.status }} className="px-2">
              <Badge 
                variant={getStatusBadge(employee.status)}
                className={`px-3 py-1 ${employee.status.toLowerCase() === 'active' ? 'bg-primary text-primary-foreground' : ''}`}
              >
                {employee.status}
              </Badge>
            </div>
          </div>
          
          {/* Actions Column - Right aligned */}
          <div style={{ width: COL_WIDTHS.actions, minWidth: COL_WIDTHS.actions }} className={`px-4 ${COL_FLEX.actions}`}>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                  <span className="sr-only">Open menu</span>
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => viewEmployeeProfile(employee)}>
                  <UserIcon className="mr-2 h-4 w-4" />
                  View Profile
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleEditUser(employee)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit Employee
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => viewOvertimeHistory(employee)}>
                  <Clock className="mr-2 h-4 w-4" />
                  Overtime History
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => openChangeStatusDialog(employee)}>
                  <ToggleRight className="mr-2 h-4 w-4" />
                  Change Status
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    );
  }, [employees, handleDepartmentChange, isItemLoaded, openChangeStatusDialog, handleEditUser, viewEmployeeProfile, viewOvertimeHistory, getStatusBadge]);

  return (
    <div className="rounded-md border overflow-hidden w-full">
      {/* Table Header - aligned with the same widths as virtualized rows */}
      <div className="flex bg-muted/50 font-medium text-sm w-full">
        <div 
          onClick={() => toggleSort('name')} 
          style={{ width: COL_WIDTHS.name, minWidth: COL_WIDTHS.name }} 
          className={`pl-4 pr-2 py-3 cursor-pointer flex items-center ${COL_FLEX.name}`}
        >
          Name <ArrowUpDown className="ml-2 h-4 w-4 inline" />
        </div>
        
        <div className={`flex ${COL_FLEX.middle}`}>
          <div 
            onClick={() => toggleSort('department')} 
            className="px-2 py-3 cursor-pointer flex items-center flex-1"
          >
            Department <ArrowUpDown className="ml-2 h-4 w-4 inline" />
          </div>
          <div 
            onClick={() => toggleSort('position')} 
            className="px-2 py-3 cursor-pointer flex items-center flex-1"
          >
            Position <ArrowUpDown className="ml-2 h-4 w-4 inline" />
          </div>
          <div 
            onClick={() => toggleSort('status')} 
            style={{ width: COL_WIDTHS.status, minWidth: COL_WIDTHS.status }} 
            className="px-2 py-3 cursor-pointer flex items-center"
          >
            Status <ArrowUpDown className="ml-2 h-4 w-4 inline" />
          </div>
        </div>
        
        <div 
          style={{ width: COL_WIDTHS.actions, minWidth: COL_WIDTHS.actions }} 
          className={`px-4 py-3 text-center ${COL_FLEX.actions}`}
        >
          Actions
        </div>
      </div>

      {/* Virtualized List - with background color to avoid white screen during scrolling */}
      <div className="h-[600px] w-full bg-background"> {/* Increased height for more content */}
        <InfiniteLoader
          isItemLoaded={isItemLoaded}
          itemCount={itemCount}
          loadMoreItems={loadMoreItems}
          threshold={10}
        >
          {({ onItemsRendered, ref }) => (
            <List
              className="scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100"
              height={600} // Increased height to match container
              width={TOTAL_WIDTH}
              itemCount={itemCount}
              itemSize={56}
              onItemsRendered={onItemsRendered}
              ref={ref}
              style={{ backgroundColor: 'transparent' }}
              overscanCount={10} // Increased to reduce blank areas during scroll
            >
              {rowRenderer}
            </List>
          )}
        </InfiniteLoader>
      </div>
    </div>
  );
});

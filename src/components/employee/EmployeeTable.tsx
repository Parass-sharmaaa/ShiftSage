import React, { useCallback, useMemo } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator 
} from "@/components/ui/dropdown-menu";
import { User } from "@/types";
import { Badge, BadgeProps } from "@/components/ui/badge";
import { Edit, MoreHorizontal, Clock, ToggleRight, User as UserIcon, ArrowUpDown } from "lucide-react";
import { useEmployees } from "@/contexts/employees/EmployeesContext";
import { FixedSizeList as List } from 'react-window';
import InfiniteLoader from 'react-window-infinite-loader';
import { debounce } from 'lodash';
import { useAuth } from "@/contexts/auth";

interface EmployeeTableProps {
  handleDepartmentChange: (employeeId: string, newDepartment: string) => void;
  viewEmployeeProfile: (employee: User) => void;
  handleEditUser: (employee: User) => void;
  viewOvertimeHistory: (employee: User) => void;
  openChangeStatusDialog: (employee: User) => void;
}

// Define column widths as percentages to fill full width
const COL_WIDTHS = {
  name: '35%', // Wider for name and ID
  department: '20%',
  position: '20%', 
  status: '15%',
  actions: '10%'
};

const TOTAL_WIDTH = '100%';



export const EmployeeTable = React.memo(function EmployeeTable({
  handleDepartmentChange,
  viewEmployeeProfile,
  handleEditUser,
  viewOvertimeHistory,
  openChangeStatusDialog
}: EmployeeTableProps) {
  const { user } = useAuth();
  const { 
    employees, 
    sortField: contextSortField, 
    sortDirection: contextSortDirection, 
    setSort,
    hasNextPage,
    fetchNextPage
  } = useEmployees();

  // Create a debounced version of fetchNextPage
  const debouncedFetchNextPage = useMemo(() => 
    debounce(() => {
      if (hasNextPage) {
        fetchNextPage();
      }
    }, 300),
    [hasNextPage, fetchNextPage]
  );

  // Set up for infinite loader
  const itemCount = hasNextPage ? employees.length + 1 : employees.length;
  const loadMoreItems = useCallback((startIndex: number): Promise<void> => {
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

  // Enhanced status badge styling to match User Management
  const getStatusBadge = useCallback((status: string): { variant: BadgeProps['variant']; className: string } => {
    switch (status?.toLowerCase()) {
      case "active":
        return { 
          variant: "default", 
          className: "bg-green-100 text-green-800 hover:bg-green-200 border-green-300" 
        };
      case "on_leave":
        return { 
          variant: "outline", 
          className: "bg-yellow-50 text-yellow-700 border-yellow-300" 
        };
      case "terminated":
        return { 
          variant: "destructive", 
          className: "bg-red-100 text-red-800 hover:bg-red-200 border-red-300" 
        };
      default:
        return { 
          variant: "secondary", 
          className: "bg-gray-100 text-gray-600" 
        };
    }
  }, []);

  // Enhanced avatar with better fallback
  const getInitials = useCallback((name: string): string => {
    if (!name) return '?';
    const names = name.trim().split(' ');
    if (names.length === 1) return names[0].charAt(0).toUpperCase();
    return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase();
  }, []);
  
  // Row renderer for virtualized list with enhanced styling
  const rowRenderer = useCallback(({ index, style }: { index: number; style: React.CSSProperties }) => {
    if (!isItemLoaded(index)) {
      // Enhanced loading row placeholder
      return (
        <div style={{ ...style, width: '100%' }} className="flex items-center px-4 py-4 border-b border-border bg-background">
          <div className="animate-pulse flex items-center space-x-4 w-full">
            <div className="rounded-full bg-muted h-10 w-10 flex-shrink-0"></div>
            <div className="flex-1 space-y-2">
              <div className="h-3 bg-muted rounded w-3/4"></div>
              <div className="h-3 bg-muted rounded w-1/2"></div>
            </div>
            <div className="h-6 bg-muted rounded w-20"></div>
            <div className="h-6 bg-muted rounded w-24"></div>
            <div className="h-6 bg-muted rounded w-16"></div>
          </div>
        </div>
      );
    }
    
    const employee = employees[index];
    const safeDepartment = employee.department || "All Departments";
    const statusConfig = getStatusBadge(employee.status);
    
    return (
      <div style={{ ...style, width: '100%' }} className="border-b border-border hover:bg-muted/50 bg-background transition-colors">
        <div className="flex items-center h-full px-4 w-full">
          {/* Name Column with Avatar - Enhanced styling */}
          <div style={{ width: COL_WIDTHS.name }} className="pr-4 flex items-center flex-shrink-0">
            <Avatar className="h-10 w-10 mr-3 flex-shrink-0 ring-2 ring-background border-2 border-border">
              <AvatarFallback className="bg-gradient-to-br from-blue-100 to-blue-200 text-blue-700 font-semibold">
                {getInitials(employee.name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col min-w-0">
              <span className="font-semibold text-foreground truncate" title={employee.name}>
                {employee.name}
              </span>
              <span className="text-sm text-muted-foreground truncate">
                ID: {employee.employee_id || `EMP-${employee.id.slice(0, 8)}`}
              </span>
            </div>
          </div>
          
          {/* Department Column - Static badge like User Management */}
          <div style={{ width: COL_WIDTHS.department }} className="px-2 flex-shrink-0">
            <div className="text-center">
              <Badge variant="outline" className="bg-gray-50 text-gray-600 border-gray-200 whitespace-normal">
                {safeDepartment}
              </Badge>
            </div>
          </div>
          
          {/* Position Column */}
          <div style={{ width: COL_WIDTHS.position }} className="px-2 flex-shrink-0">
            <div className="text-center font-medium text-sm">
              {employee.position || '-'}
            </div>
          </div>
          
          {/* Status Column - Enhanced badges */}
          <div style={{ width: COL_WIDTHS.status }} className="px-2 flex-shrink-0">
            <div className="text-center">
              <Badge 
                variant={statusConfig.variant}
                className={`px-3 py-1.5 font-medium ${statusConfig.className}`}
              >
                {employee.status}
              </Badge>
            </div>
          </div>
          
          {/* Actions Column - Enhanced dropdown */}
          <div style={{ width: COL_WIDTHS.actions }} className="px-2 flex-shrink-0">
            <div className="text-center">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="ghost" 
                    className="h-9 w-9 p-0 hover:bg-muted/80 focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <span className="sr-only">Open menu for {employee.name}</span>
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem 
                    onClick={() => viewEmployeeProfile(employee)}
                    className="cursor-pointer hover:bg-muted/80"
                  >
                    <UserIcon className="mr-2 h-4 w-4 text-blue-600" />
                    View Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => handleEditUser(employee)}
                    className="cursor-pointer hover:bg-muted/80"
                  >
                    <Edit className="mr-2 h-4 w-4 text-green-600" />
                    Edit Employee
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => viewOvertimeHistory(employee)}
                    className="cursor-pointer hover:bg-muted/80"
                  >
                    <Clock className="mr-2 h-4 w-4 text-purple-600" />
                    Overtime History
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    onClick={() => openChangeStatusDialog(employee)}
                    className="cursor-pointer hover:bg-muted/80"
                  >
                    <ToggleRight className="mr-2 h-4 w-4 text-orange-600" />
                    Change Status
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </div>
    );
  }, [employees, handleDepartmentChange, isItemLoaded, openChangeStatusDialog, handleEditUser, viewEmployeeProfile, viewOvertimeHistory, getStatusBadge, getInitials]);

  return (
    <div className="w-full rounded-lg border bg-card shadow-sm">
      {/* Enhanced Table Header */}
      <div className="flex bg-muted/50 font-medium text-sm border-b w-full">
        <div 
          onClick={() => toggleSort('name')} 
          style={{ width: COL_WIDTHS.name }} 
          className="px-4 py-3 cursor-pointer text-center font-semibold text-sm hover:bg-muted/70 transition-colors flex-shrink-0"
        >
          <div className="flex items-center justify-center gap-1">
            <span className="font-semibold">Name</span>
            <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
          </div>
        </div>
        
        <div 
          onClick={() => toggleSort('department')} 
          style={{ width: COL_WIDTHS.department }}
          className="px-2 py-3 cursor-pointer text-center font-semibold text-sm hover:bg-muted/70 transition-colors flex-shrink-0"
        >
          <div className="flex items-center justify-center gap-1">
            <span className="font-semibold">Department</span>
            <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
          </div>
        </div>
        
        <div 
          onClick={() => toggleSort('position')} 
          style={{ width: COL_WIDTHS.position }}
          className="px-2 py-3 cursor-pointer text-center font-semibold text-sm hover:bg-muted/70 transition-colors flex-shrink-0"
        >
          <div className="flex items-center justify-center gap-1">
            <span className="font-semibold">Position</span>
            <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
          </div>
        </div>
        
        <div 
          onClick={() => toggleSort('status')} 
          style={{ width: COL_WIDTHS.status }}
          className="px-2 py-3 cursor-pointer text-center font-semibold text-sm hover:bg-muted/70 transition-colors flex-shrink-0"
        >
          <div className="flex items-center justify-center gap-1">
            <span className="font-semibold">Status</span>
            <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
          </div>
        </div>
        
        <div 
          style={{ width: COL_WIDTHS.actions }} 
          className="py-3 text-center font-semibold text-sm flex items-center justify-center flex-shrink-0"
        >
          <span className="font-semibold">Actions</span>
        </div>
      </div>

      {/* Virtualized List with enhanced styling */}
      <div className="h-[600px] w-full bg-background">
        <InfiniteLoader
          isItemLoaded={isItemLoaded}
          itemCount={itemCount}
          loadMoreItems={loadMoreItems}
          threshold={10}
        >
          {({ onItemsRendered, ref }) => (
            <List
              className="scrollbar-thin scrollbar-thumb-muted scrollbar-track-background"
              height={600}
              width="100%"
              itemCount={itemCount}
              itemSize={64} // Increased from 56 for better spacing
              onItemsRendered={onItemsRendered}
              ref={ref}
              style={{ backgroundColor: 'transparent', width: '100%' }}
              overscanCount={10}
            >
              {rowRenderer}
            </List>
          )}
        </InfiniteLoader>
      </div>
    </div>
  );
});

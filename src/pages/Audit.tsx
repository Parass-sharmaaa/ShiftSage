import React, { useState, useMemo } from "react";
import { useAuth } from "@/contexts/auth/useAuth";
import { useDailyOvertimeRecords } from "@/hooks/useQueryHooks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, RefreshCw, ChevronDown, ArrowUpDown } from "lucide-react";
import { toast } from "sonner";
import { exportSecureCSV, type CsvExportConfig } from "@/utils/csvSecurity";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import {
  ColumnDef,
  ColumnFiltersState,
  FilterFn,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
  VisibilityState,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Types for overtime data
type DayWiseData = {
  date: string;
  employeeId: string;
  employeeName: string;
  department: string;
  hours: number;
  createdByName?: string | null;
  approverName?: string | null;
  dateCreated?: string | null;
};

// New type for flattened monthly rows
// Each row is one employee for one month
export type EmployeeMonthRow = {
  employeeId: string;
  employeeName: string;
  department: string;
  month: string; // e.g., "Jan 2024"
  hours: number;
};

const Audit = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("day-wise");
  
  // Fetch daily overtime records for the user's company (and department if department_head)
  const companyId = user?.company_id;
  const userRole = user?.role;
  
  // Normalize user.department to always be string[]
  const userAuthDept = user?.department;
  const userDept = useMemo(() => {
    if (typeof userAuthDept === 'string') {
      return userAuthDept.split(',').map(d => d.trim()).filter(d => d);
    }
    return Array.isArray(userAuthDept) ? userAuthDept : [];
  }, [userAuthDept]);
  
  // Only pass department if department_head and userDept has entries
  const { data: overtimeRecordsResponse, isLoading, error, refetch } = useDailyOvertimeRecords({ 
    companyId: companyId || '', // Empty string if undefined
    department: userRole === 'department_head' && userDept.length > 0 ? userDept : undefined,
    enabled: !!companyId // Only run query if companyId exists
  });
  
  // Function to handle data refresh
  const handleRefresh = async () => {
    await toast.promise(
      refetch(),
      {
        loading: 'Refreshing data...',
        success: 'Data refreshed successfully',
        error: 'Failed to refresh data',
      }
    );
  };

  // Sorting/filter state
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    employeeId: false, // Hide the employeeId column by default
  });
  const [rowSelection, setRowSelection] = useState({});

  const monthOptions = [
    { value: 'all', label: 'All Months' },
    { value: '0', label: 'January' },
    { value: '1', label: 'February' },
    { value: '2', label: 'March' },
    { value: '3', label: 'April' },
    { value: '4', label: 'May' },
    { value: '5', label: 'June' },
    { value: '6', label: 'July' },
    { value: '7', label: 'August' },
    { value: '8', label: 'September' },
    { value: '9', label: 'October' },
    { value: '10', label: 'November' },
    { value: '11', label: 'December' }
  ];

  // Process the data from the response
  const overtimeRecords = useMemo(() => {
    if (!overtimeRecordsResponse) {
      return [];
    }
    
    // The edge function returns data in a nested structure
    // It could be directly in overtimeRecordsResponse or in overtimeRecordsResponse.data
    const dailyRecords = overtimeRecordsResponse.data || overtimeRecordsResponse;
    
    if (!dailyRecords) {
      return [];
    }
    
    const records = [];
    
    // Handle the grouped records by date
    if (typeof dailyRecords === 'object' && !Array.isArray(dailyRecords)) {
      // Flatten the grouped records
      for (const date in dailyRecords) {
        if (Array.isArray(dailyRecords[date])) {
          dailyRecords[date].forEach(record => {
            // Add the date to each record
            records.push({
              ...record,
              date
            });
          });
        }
      }
    } else if (Array.isArray(dailyRecords)) {
      // If it's already an array, just use it
      return dailyRecords;
    }
    
    return records;
  }, [overtimeRecordsResponse]);

  // Map backend records to day-wise data rows
  const dayWiseData: DayWiseData[] = useMemo(() => {
    if (!overtimeRecords || overtimeRecords.length === 0) {
      return [];
    }
    
    return overtimeRecords
      .filter((rec: unknown): rec is { date: string; status?: string; department?: string; employee_id?: string; employee_name?: string; employees?: unknown; hours?: number } => {
        if (typeof rec !== 'object' || rec === null) return false;
        return 'status' in rec && typeof (rec as { status?: string }).status === 'string';
      })
      .filter((rec) => {
        if (selectedMonth === 'all') return true;
        try {
          const month = new Date(rec.date).getMonth();
          return month === parseInt(selectedMonth);
        } catch (e) {
          console.error('Error parsing date:', rec.date, e);
          return false;
        }
      })
      // Add department filtering for department_head
      .filter((rec) => {
        if (userRole === 'department_head' && userDept && userDept.length > 0) {
          // rec.department is a string from overtime_requests records or joined employees
          // userDept is guaranteed to be string[] here
          return userDept.includes(rec.department);
        }
        return true;
      })
      .map((rec) => {
        // Handle nested employee data structure
        let employeeName = rec.employee_name || 'Unknown';
        let department = rec.department || 'Unknown';
        // If employees data is available in the nested structure
        if (rec.employees) {
          const employeeData = rec.employees;
          if (Array.isArray(employeeData) && employeeData.length > 0) {
            const emp = employeeData[0];
            if (typeof emp === 'object' && emp !== null) {
              const empObj = emp as { first_name?: string; last_name?: string; department?: string };
              const firstName = empObj.first_name || '';
              const lastName = empObj.last_name || '';
            employeeName = `${firstName} ${lastName}`.trim() || employeeName;
              department = empObj.department || department;
            }
          } else if (typeof employeeData === 'object' && employeeData !== null) {
            const firstName = 'first_name' in employeeData ? (employeeData as { first_name?: string }).first_name || '' : '';
            const lastName = 'last_name' in employeeData ? (employeeData as { last_name?: string }).last_name || '' : '';
            employeeName = `${firstName} ${lastName}`.trim() || employeeName;
            department = 'department' in employeeData ? (employeeData as { department?: string }).department || department : department;
          }
        }
        type RecWithOptionalFields = {
          created_by_name?: string | null;
          approver_name?: string | null;
          submitted_at?: string | null;
          [key: string]: unknown;
        };
        const recTyped = rec as RecWithOptionalFields;
        return {
          date: rec.date,
          employeeId: rec.employee_id,
          employeeName: employeeName,
          department: department,
          hours: rec.hours || 0,
          createdByName: recTyped.created_by_name ?? null,
          approverName: recTyped.approver_name ?? null,
          dateCreated: recTyped.submitted_at ?? null,
        };
      });
  }, [overtimeRecords, selectedMonth, userRole, userDept]);

  // Function to handle secure CSV download
  const handleDownload = async (data: DayWiseData[], filename: string) => {
    try {
      // For day-wise data
        const headers = ['Overtime date', 'Date created', 'Employee', 'Department', 'Hours', 'Created By', 'Approver'];
      const csvData = data.map(item => [
          item.date,
          item.dateCreated ? new Date(item.dateCreated).toLocaleString() : '-',
          item.employeeName,
          item.department,
          item.hours,
          item.createdByName || '-',
          item.approverName || '-'
        ]);

        const config: CsvExportConfig = {
          filename,
          headers,
          preventInjection: true
        };

        await exportSecureCSV(csvData, config);
      
      toast.success(`Downloaded ${filename}.csv successfully`);
    } catch (error) {
      toast.error('Failed to download data');
      console.error('Download error:', error);
    }
  };

  // Define columns for the data table
  const columns: ColumnDef<DayWiseData>[] = [
    {
      id: "employeeId",
      accessorKey: "employeeId",
      enableHiding: false,
      filterFn: (row, id, filterValue) => {
        // This is a custom filter function for the employeeId column
        // It checks if the employeeId is in the list of filtered IDs
        if (!Array.isArray(filterValue)) return true;
        return filterValue.includes(row.getValue(id));
      },
      enableColumnFilter: true,
      enableSorting: false,
      // Hide this column from display - it's only used for filtering
      size: 0,
      minSize: 0,
      maxSize: 0,
    },
    {
      accessorKey: "date",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="whitespace-nowrap font-medium w-full justify-center"
        >
          Overtime date
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => <div className="font-medium text-center">{row.getValue("date")}</div>,
    },
    {
      accessorKey: "dateCreated",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="whitespace-nowrap font-medium w-full justify-center"
        >
          Date created
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => {
        const value = row.getValue("dateCreated");
        return (
          <div className="text-center">
            {value ? new Date(value as string).toLocaleString() : '-'}
          </div>
        );
      },
    },
    {
      accessorKey: "employeeName",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="whitespace-nowrap font-medium w-full justify-center"
        >
          Employee
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => <div className="text-center">{row.getValue("employeeName")}</div>,
    },
    {
      accessorKey: "department",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="whitespace-nowrap font-medium w-full justify-center"
        >
          Department
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => <div className="text-center">{row.getValue("department")}</div>,
    },
    {
      accessorKey: "hours",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="whitespace-nowrap font-medium w-full justify-center"
        >
          Hours
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => <div className="text-center">{row.getValue("hours")}</div>,
    },
    {
      accessorKey: "createdByName",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="whitespace-nowrap font-medium w-full justify-center"
        >
          Created By
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => <div className="text-center">{row.getValue("createdByName") || '-'}</div>,
    },
    {
      accessorKey: "approverName",
      header: ({ column }) => (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="whitespace-nowrap font-medium w-full justify-center"
        >
          Approver
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      ),
      cell: ({ row }) => <div className="text-center">{row.getValue("approverName") || '-'}</div>,
    },
  ];

  // Create the table instance
  const table = useReactTable({
    data: dayWiseData,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
    },
  });

  // Show error if there is one
  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Error Loading Overtime Data</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-red-500">
            {error.toString()}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Overtime Audit</CardTitle>
        </CardHeader>
        <CardContent className="h-[400px] flex items-center justify-center">
          <div className="space-y-4 w-full max-w-md">
            <div className="h-8 bg-muted/50 rounded-md animate-pulse"></div>
            <div className="h-64 bg-muted/50 rounded-md animate-pulse"></div>
            <div className="h-8 bg-muted/50 rounded-md animate-pulse w-3/4 mx-auto"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <Card>
        <CardContent>
          <div className="w-full">
            <div className="flex flex-col md:flex-row items-center gap-4 py-4">
          <Input 
                placeholder="Filter by name or department..."
            value={searchQuery}
                onChange={(event) => {
                  const value = event.target.value;
                  setSearchQuery(value);
                  
                  // Filter the data manually based on the search query
                  if (value) {
                    const lowerValue = value.toLowerCase();
                    const filtered = dayWiseData.filter(item => 
                      (item.employeeName?.toLowerCase().includes(lowerValue) || 
                       item.department?.toLowerCase().includes(lowerValue))
                    );
                    
                    // Use a dummy column filter to trigger table update
                    table.setColumnFilters([
                      {
                        id: 'employeeId',
                        value: filtered.map(item => item.employeeId)
                      }
                    ]);
                  } else {
                    // Clear filters when search is empty
                    table.resetColumnFilters();
                  }
                }}
                className="max-w-sm"
              />
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium whitespace-nowrap">Month:</span>
          <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                  <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select month" />
            </SelectTrigger>
            <SelectContent>
              {monthOptions.map(option => (
                <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
              <div className="flex items-center gap-2 ml-auto">
            <Button onClick={handleRefresh} variant="outline" size="sm">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Button 
                  onClick={() => handleDownload(dayWiseData, 'overtime-audit')}
              variant="outline"
              size="sm"
            >
              <Download className="h-4 w-4 mr-2" />
              Download CSV
            </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                      Columns <ChevronDown className="ml-2 h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {table
                      .getAllColumns()
                      .filter((column) => column.getCanHide() && column.id !== 'employeeId')
                      .map((column) => {
                        return (
                          <DropdownMenuCheckboxItem
                            key={column.id}
                            className="capitalize"
                            checked={column.getIsVisible()}
                            onCheckedChange={(value) =>
                              column.toggleVisibility(!!value)
                            }
                          >
                            {column.id}
                          </DropdownMenuCheckboxItem>
                        )
                      })}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
          </div>
            <div className="rounded-md border">
          <Table>
            <TableHeader>
                  {table.getHeaderGroups().map((headerGroup) => (
                    <TableRow key={headerGroup.id}>
                      {headerGroup.headers.map((header) => {
                        return (
                          <TableHead key={header.id} className="text-center">
                            {header.isPlaceholder
                              ? null
                              : flexRender(
                                  header.column.columnDef.header,
                                  header.getContext()
                                )}
                          </TableHead>
                        )
                      })}
              </TableRow>
                  ))}
            </TableHeader>
            <TableBody>
                  {table.getRowModel().rows?.length ? (
                    table.getRowModel().rows.map((row) => (
                      <TableRow
                        key={row.id}
                        data-state={row.getIsSelected() && "selected"}
                      >
                        {row.getVisibleCells().map((cell) => (
                          <TableCell key={cell.id}>
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext()
                            )}
                          </TableCell>
                        ))}
                </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={columns.length}
                        className="h-24 text-center"
                      >
                        No overtime records found
                      </TableCell>
                    </TableRow>
              )}
            </TableBody>
          </Table>
            </div>
            <div className="flex items-center justify-end space-x-2 py-4">
              <div className="flex-1 text-sm text-muted-foreground">
                Showing {table.getFilteredRowModel().rows.length} record(s)
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => table.previousPage()}
                  disabled={!table.getCanPreviousPage()}
                >
                  Previous
                </Button>
                <div className="flex items-center justify-center space-x-1">
          {(() => {
                    const currentPage = table.getState().pagination.pageIndex + 1;
                    const totalPages = table.getPageCount();
                    const maxButtons = 5; // Maximum number of page buttons to show
                    
                    // If we have a small number of pages, just show all of them
                    if (totalPages <= maxButtons) {
                      return Array.from({length: totalPages}, (_, i) => i + 1).map((page) => (
                        <Button
                          key={page}
                          variant={currentPage === page ? "default" : "outline"}
                          size="sm"
                          onClick={() => table.setPageIndex(page - 1)}
                          className="w-8 h-8 p-0"
                        >
                          {page}
                        </Button>
                      ));
                    }
                    
                    // For larger number of pages, show a subset with ellipsis
                    const buttons = [];
                    
                    // Always show first page
                    buttons.push(
                      <Button
                        key={1}
                        variant={currentPage === 1 ? "default" : "outline"}
                        size="sm"
                        onClick={() => table.setPageIndex(0)}
                        className="w-8 h-8 p-0"
                      >
                        1
                      </Button>
                    );
                    
                    // Calculate range of pages to show around current page
                    let startPage = Math.max(2, currentPage - 1);
                    let endPage = Math.min(totalPages - 1, currentPage + 1);
                    
                    // Adjust if we're near the start
                    if (currentPage <= 3) {
                      endPage = Math.min(totalPages - 1, 4);
                    }
                    
                    // Adjust if we're near the end
                    if (currentPage >= totalPages - 2) {
                      startPage = Math.max(2, totalPages - 3);
                    }
                    
                    // Add ellipsis if needed before middle pages
                    if (startPage > 2) {
                      buttons.push(
                        <div key="ellipsis-1" className="px-2">
                          ...
                        </div>
                      );
                    }
                    
                    // Add middle pages
                    for (let i = startPage; i <= endPage; i++) {
                      buttons.push(
                        <Button
                          key={i}
                          variant={currentPage === i ? "default" : "outline"}
                          size="sm"
                          onClick={() => table.setPageIndex(i - 1)}
                          className="w-8 h-8 p-0"
                        >
                          {i}
                        </Button>
                      );
                    }
                    
                    // Add ellipsis if needed after middle pages
                    if (endPage < totalPages - 1) {
                      buttons.push(
                        <div key="ellipsis-2" className="px-2">
                          ...
                        </div>
                      );
                    }
                    
                    // Always show last page
                    if (totalPages > 1) {
                      buttons.push(
                        <Button
                          key={totalPages}
                          variant={currentPage === totalPages ? "default" : "outline"}
                          size="sm"
                          onClick={() => table.setPageIndex(totalPages - 1)}
                          className="w-8 h-8 p-0"
                        >
                          {totalPages}
                        </Button>
                      );
                    }
                    
                    return buttons;
                  })()}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => table.nextPage()}
                  disabled={!table.getCanNextPage()}
                >
                  Next
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Audit;

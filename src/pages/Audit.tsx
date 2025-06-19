import React, { useState, useMemo } from "react";
import { useAuth } from "@/contexts/auth/useAuth";
import { useDailyOvertimeRecords } from "@/hooks/useQueryHooks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Download, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { exportSecureCSV, type CsvExportConfig } from "@/utils/csvSecurity";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";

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
    try {
      toast.loading('Refreshing data...');
      await refetch();
      toast.success('Data refreshed successfully');
    } catch (err) {
      toast.error('Failed to refresh data');
      console.error('Refresh error:', err);
    }
  };

  // Sorting/filter state
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentDayWisePage, setCurrentDayWisePage] = useState<number>(1);
  const [currentMonthlyPage, setCurrentMonthlyPage] = useState<number>(1);
  const rowsPerPage = 10;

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

  // Add state for sorting for both tabs
  const [dayWiseSortField, setDayWiseSortField] = useState<keyof DayWiseData>('date');
  const [dayWiseSortDirection, setDayWiseSortDirection] = useState<'asc' | 'desc'>('asc');
  const [monthlySortField, setMonthlySortField] = useState<keyof EmployeeMonthRow>('employeeName');
  const [monthlySortDirection, setMonthlySortDirection] = useState<'asc' | 'desc'>('asc');

  // Update sortedDayWiseData to use sorting
  const sortedDayWiseData = useMemo(() => {
    const sorted = [...dayWiseData].sort((a, b) => {
      let aValue = a[dayWiseSortField];
      let bValue = b[dayWiseSortField];
      // For string fields, compare case-insensitively
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }
      if (aValue < bValue) return dayWiseSortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return dayWiseSortDirection === 'asc' ? 1 : -1;
      return 0;
    });
    return sorted;
  }, [dayWiseData, dayWiseSortField, dayWiseSortDirection]);

  // Group by employee+month for monthly data (flattened)
  const monthlyRows: EmployeeMonthRow[] = useMemo(() => {
    const filteredDayWiseData = dayWiseData.filter(record => {
      if (userRole === 'department_head' && userDept && userDept.length > 0) {
        // record.department is a string
        // userDept is guaranteed to be string[] here
        return userDept.includes(record.department);
      }
      return true;
    });

    const rowMap = new Map<string, EmployeeMonthRow>();

    filteredDayWiseData.forEach(record => {
      const dateObj = new Date(record.date);
      const month = dateObj.toLocaleString('default', { month: 'short', year: 'numeric' });
      const key = `${record.employeeId}__${month}`;
      if (!rowMap.has(key)) {
        rowMap.set(key, {
          employeeId: record.employeeId,
          employeeName: record.employeeName,
          department: record.department,
          month,
          hours: 0,
        });
      }
      rowMap.get(key)!.hours += record.hours;
    });

    return Array.from(rowMap.values()).sort((a, b) => {
      if (a.employeeName < b.employeeName) return -1;
      if (a.employeeName > b.employeeName) return 1;
      return new Date(b.month).getTime() - new Date(a.month).getTime();
    });
  }, [dayWiseData, userRole, userDept]);

  // Update sortedMonthlyRows to use sorting
  const sortedMonthlyRows = useMemo(() => {
    const sorted = [...monthlyRows].sort((a, b) => {
      let aValue = a[monthlySortField];
      let bValue = b[monthlySortField];
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }
      if (aValue < bValue) return monthlySortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return monthlySortDirection === 'asc' ? 1 : -1;
      return 0;
    });
    return sorted;
  }, [monthlyRows, monthlySortField, monthlySortDirection]);

  // Function to handle secure CSV download
  const handleDownload = async (data: DayWiseData[] | EmployeeMonthRow[], filename: string) => {
    try {
      // For day-wise data
      if (data.length > 0 && 'date' in data[0]) {
        const headers = ['Overtime date', 'Date created', 'Employee', 'Department', 'Hours', 'Created By', 'Approver'];
        const csvData = (data as DayWiseData[]).map(item => [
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
      } 
      // For monthly data (flattened)
      else if (data.length > 0 && 'month' in data[0]) {
        const headers = ['Employee', 'Department', 'Month', 'Hours'];
        const csvData = (data as EmployeeMonthRow[]).map(item => [
          item.employeeName,
          item.department,
          item.month,
          item.hours
        ]);

        const config: CsvExportConfig = {
          filename,
          headers,
          preventInjection: true
        };

        await exportSecureCSV(csvData, config);
      }
      
      toast.success(`Downloaded ${filename}.csv successfully`);
    } catch (error) {
      toast.error('Failed to download data');
      console.error('Download error:', error);
    }
  };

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
    <div className="space-y-6">
      {/* Tabs and Refresh button in a single row */}
      <div className="flex items-center justify-between w-full mb-4">
        <div className="flex-1">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="inline-flex">
              <TabsTrigger value="day-wise">Day Wise</TabsTrigger>
              <TabsTrigger value="monthly">Monthly</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          disabled={isLoading}
          className="ml-2"
        >
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh Data
        </Button>
      </div>
      {/* Tab Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        {/* Day-wise Tab Content */}
        <TabsContent value="day-wise">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div>
                <CardTitle className="text-base font-medium">Day-wise Overtime Hours</CardTitle>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => handleDownload(sortedDayWiseData as DayWiseData[], 'day-wise-overtime')}
                disabled={sortedDayWiseData.length === 0}
              >
                <Download className="mr-2 h-4 w-4" />
                Download
              </Button>
            </CardHeader>
            <CardContent>
              <div className="mb-4 flex flex-col sm:flex-row sm:items-center gap-2">
                <div className="relative flex-1 max-w-sm">
                  <Input
                    placeholder="Search by employee, department, or date..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentDayWisePage(1);
                      setCurrentMonthlyPage(1);
                    }}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium whitespace-nowrap">Filter by Month:</span>
                  <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Select month" />
                    </SelectTrigger>
                    <SelectContent>
                      {monthOptions.map((month) => (
                        <SelectItem key={month.value} value={month.value}>
                          {month.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="overflow-x-auto rounded-2xl shadow-md min-h-[440px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="cursor-pointer select-none" onClick={() => {
                        if (dayWiseSortField === 'date') setDayWiseSortDirection(dayWiseSortDirection === 'asc' ? 'desc' : 'asc');
                        else { setDayWiseSortField('date'); setDayWiseSortDirection('asc'); }
                      }}>Overtime date {dayWiseSortField === 'date' ? (dayWiseSortDirection === 'asc' ? '▲' : '▼') : ''}</TableHead>
                      <TableHead className="cursor-pointer select-none" onClick={() => {
                        if (dayWiseSortField === 'dateCreated') setDayWiseSortDirection(dayWiseSortDirection === 'asc' ? 'desc' : 'asc');
                        else { setDayWiseSortField('dateCreated'); setDayWiseSortDirection('asc'); }
                      }}>Date created {dayWiseSortField === 'dateCreated' ? (dayWiseSortDirection === 'asc' ? '▲' : '▼') : ''}</TableHead>
                      <TableHead className="cursor-pointer select-none" onClick={() => {
                        if (dayWiseSortField === 'employeeName') setDayWiseSortDirection(dayWiseSortDirection === 'asc' ? 'desc' : 'asc');
                        else { setDayWiseSortField('employeeName'); setDayWiseSortDirection('asc'); }
                      }}>Employee {dayWiseSortField === 'employeeName' ? (dayWiseSortDirection === 'asc' ? '▲' : '▼') : ''}</TableHead>
                      <TableHead className="cursor-pointer select-none" onClick={() => {
                        if (dayWiseSortField === 'department') setDayWiseSortDirection(dayWiseSortDirection === 'asc' ? 'desc' : 'asc');
                        else { setDayWiseSortField('department'); setDayWiseSortDirection('asc'); }
                      }}>Department {dayWiseSortField === 'department' ? (dayWiseSortDirection === 'asc' ? '▲' : '▼') : ''}</TableHead>
                      <TableHead className="cursor-pointer select-none" onClick={() => {
                        if (dayWiseSortField === 'hours') setDayWiseSortDirection(dayWiseSortDirection === 'asc' ? 'desc' : 'asc');
                        else { setDayWiseSortField('hours'); setDayWiseSortDirection('asc'); }
                      }}>Hours {dayWiseSortField === 'hours' ? (dayWiseSortDirection === 'asc' ? '▲' : '▼') : ''}</TableHead>
                      <TableHead className="cursor-pointer select-none" onClick={() => {
                        if (dayWiseSortField === 'createdByName') setDayWiseSortDirection(dayWiseSortDirection === 'asc' ? 'desc' : 'asc');
                        else { setDayWiseSortField('createdByName'); setDayWiseSortDirection('asc'); }
                      }}>Created By {dayWiseSortField === 'createdByName' ? (dayWiseSortDirection === 'asc' ? '▲' : '▼') : ''}</TableHead>
                      <TableHead className="cursor-pointer select-none" onClick={() => {
                        if (dayWiseSortField === 'approverName') setDayWiseSortDirection(dayWiseSortDirection === 'asc' ? 'desc' : 'asc');
                        else { setDayWiseSortField('approverName'); setDayWiseSortDirection('asc'); }
                      }}>Approver {dayWiseSortField === 'approverName' ? (dayWiseSortDirection === 'asc' ? '▲' : '▼') : ''}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sortedDayWiseData.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-4">No overtime records found</TableCell>
                      </TableRow>
                    ) : (
                      sortedDayWiseData
                        .filter(row => {
                          if (!searchQuery.trim()) return true;
                          const query = searchQuery.toLowerCase();
                          return (
                            row.employeeName.toLowerCase().includes(query) ||
                            row.department.toLowerCase().includes(query) ||
                            row.date.toLowerCase().includes(query) ||
                            (row.createdByName?.toLowerCase().includes(query) ?? false) ||
                            (row.approverName?.toLowerCase().includes(query) ?? false)
                          );
                        })
                        .slice((currentDayWisePage - 1) * rowsPerPage, currentDayWisePage * rowsPerPage)
                        .map((row, idx) => (
                          <TableRow key={idx}>
                            <TableCell>{row.date}</TableCell>
                            <TableCell>{row.dateCreated ? new Date(row.dateCreated).toLocaleString() : '-'}</TableCell>
                            <TableCell>{row.employeeName}</TableCell>
                            <TableCell>{row.department}</TableCell>
                            <TableCell>{row.hours}</TableCell>
                            <TableCell>{row.createdByName || '-'}</TableCell>
                            <TableCell>{row.approverName || '-'}</TableCell>
                          </TableRow>
                        ))
                    )}
                  </TableBody>
                </Table>
              </div>
              {/* Row count info */}
              {(() => {
                const filtered = sortedDayWiseData.filter(row => {
                  if (!searchQuery.trim()) return true;
                  const query = searchQuery.toLowerCase();
                  return (
                    row.employeeName.toLowerCase().includes(query) ||
                    row.department.toLowerCase().includes(query) ||
                    row.date.toLowerCase().includes(query) ||
                    (row.createdByName?.toLowerCase().includes(query) ?? false) ||
                    (row.approverName?.toLowerCase().includes(query) ?? false)
                  );
                });
                const total = filtered.length;
                const start = total === 0 ? 0 : (currentDayWisePage - 1) * rowsPerPage + 1;
                const end = Math.min(currentDayWisePage * rowsPerPage, total);
                return (
                  <div className="text-xs text-muted-foreground mt-2">Showing {start}–{end} of {total} records</div>
                );
              })()}
              {/* Pagination always visible */}
              <div className="mt-4">
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious 
                        onClick={() => setCurrentDayWisePage(prev => Math.max(prev - 1, 1))}
                        className={currentDayWisePage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                      />
                    </PaginationItem>
                    {Array.from({ length: Math.max(1, Math.ceil(sortedDayWiseData.filter(row => {
                      if (!searchQuery.trim()) return true;
                      const query = searchQuery.toLowerCase();
                      return (
                        row.employeeName.toLowerCase().includes(query) ||
                        row.department.toLowerCase().includes(query) ||
                        row.date.toLowerCase().includes(query) ||
                        (row.createdByName?.toLowerCase().includes(query) ?? false) ||
                        (row.approverName?.toLowerCase().includes(query) ?? false)
                      );
                    }).length / rowsPerPage)) }).map((_, i) => (
                      <PaginationItem key={i}>
                        <PaginationLink 
                          isActive={currentDayWisePage === i + 1}
                          onClick={() => setCurrentDayWisePage(i + 1)}
                          className="cursor-pointer"
                        >
                          {i + 1}
                        </PaginationLink>
                      </PaginationItem>
                    ))}
                    <PaginationItem>
                      <PaginationNext 
                        onClick={() => setCurrentDayWisePage(prev => Math.min(prev + 1, Math.max(1, Math.ceil(sortedDayWiseData.filter(row => {
                          if (!searchQuery.trim()) return true;
                          const query = searchQuery.toLowerCase();
                          return (
                            row.employeeName.toLowerCase().includes(query) ||
                            row.department.toLowerCase().includes(query) ||
                            row.date.toLowerCase().includes(query) ||
                            (row.createdByName?.toLowerCase().includes(query) ?? false) ||
                            (row.approverName?.toLowerCase().includes(query) ?? false)
                          );
                        }).length / rowsPerPage))))}
                        className={currentDayWisePage === Math.max(1, Math.ceil(sortedDayWiseData.filter(row => {
                          if (!searchQuery.trim()) return true;
                          const query = searchQuery.toLowerCase();
                          return (
                            row.employeeName.toLowerCase().includes(query) ||
                            row.department.toLowerCase().includes(query) ||
                            row.date.toLowerCase().includes(query) ||
                            (row.createdByName?.toLowerCase().includes(query) ?? false) ||
                            (row.approverName?.toLowerCase().includes(query) ?? false)
                          );
                        }).length / rowsPerPage)) ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
              {/* END Daywise Pagination */}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Monthly Tab Content */}
        <TabsContent value="monthly">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div>
                <CardTitle className="text-base font-medium">Monthly Overtime Summary</CardTitle>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => handleDownload(sortedMonthlyRows as EmployeeMonthRow[], 'monthly-overtime')}
                disabled={sortedMonthlyRows.length === 0}
              >
                <Download className="mr-2 h-4 w-4" />
                Download
              </Button>
            </CardHeader>
            <CardContent>
              <div className="mb-4 flex flex-col sm:flex-row sm:items-center gap-2">
                <div className="relative flex-1 max-w-sm">
                  <Input
                    placeholder="Search by employee, department, or month..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentMonthlyPage(1);
                    }}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium whitespace-nowrap">Filter by Month:</span>
                  <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Select month" />
                    </SelectTrigger>
                    <SelectContent>
                      {monthOptions.map((month) => (
                        <SelectItem key={month.value} value={month.value}>
                          {month.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="overflow-x-auto rounded-2xl shadow-md min-h-[440px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="cursor-pointer select-none" onClick={() => {
                        if (monthlySortField === 'employeeName') setMonthlySortDirection(monthlySortDirection === 'asc' ? 'desc' : 'asc');
                        else { setMonthlySortField('employeeName'); setMonthlySortDirection('asc'); }
                      }}>Employee {monthlySortField === 'employeeName' ? (monthlySortDirection === 'asc' ? '▲' : '▼') : ''}</TableHead>
                      <TableHead className="cursor-pointer select-none" onClick={() => {
                        if (monthlySortField === 'department') setMonthlySortDirection(monthlySortDirection === 'asc' ? 'desc' : 'asc');
                        else { setMonthlySortField('department'); setMonthlySortDirection('asc'); }
                      }}>Department {monthlySortField === 'department' ? (monthlySortDirection === 'asc' ? '▲' : '▼') : ''}</TableHead>
                      <TableHead className="cursor-pointer select-none" onClick={() => {
                        if (monthlySortField === 'month') setMonthlySortDirection(monthlySortDirection === 'asc' ? 'desc' : 'asc');
                        else { setMonthlySortField('month'); setMonthlySortDirection('asc'); }
                      }}>Month {monthlySortField === 'month' ? (monthlySortDirection === 'asc' ? '▲' : '▼') : ''}</TableHead>
                      <TableHead className="cursor-pointer select-none" onClick={() => {
                        if (monthlySortField === 'hours') setMonthlySortDirection(monthlySortDirection === 'asc' ? 'desc' : 'asc');
                        else { setMonthlySortField('hours'); setMonthlySortDirection('asc'); }
                      }}>Hours {monthlySortField === 'hours' ? (monthlySortDirection === 'asc' ? '▲' : '▼') : ''}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sortedMonthlyRows.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-4">No overtime records found</TableCell>
                      </TableRow>
                    ) : (
                      sortedMonthlyRows
                        .filter(row => {
                          if (!searchQuery.trim()) return true;
                          const query = searchQuery.toLowerCase();
                          return (
                            row.employeeName.toLowerCase().includes(query) ||
                            row.department.toLowerCase().includes(query) ||
                            row.month.toLowerCase().includes(query)
                          );
                        })
                        .slice((currentMonthlyPage - 1) * rowsPerPage, currentMonthlyPage * rowsPerPage)
                        .map((row) => (
                          <TableRow key={`${row.employeeId}-${row.month}`}>
                            <TableCell>{row.employeeName}</TableCell>
                            <TableCell>{row.department}</TableCell>
                            <TableCell>{row.month}</TableCell>
                            <TableCell>{row.hours}</TableCell>
                          </TableRow>
                        ))
                    )}
                  </TableBody>
                </Table>
              </div>
              {/* Row count info */}
              {(() => {
                const filtered = sortedMonthlyRows.filter(row => {
                  if (!searchQuery.trim()) return true;
                  const query = searchQuery.toLowerCase();
                  return (
                    row.employeeName.toLowerCase().includes(query) ||
                    row.department.toLowerCase().includes(query) ||
                    row.month.toLowerCase().includes(query)
                  );
                });
                const total = filtered.length;
                const start = total === 0 ? 0 : (currentMonthlyPage - 1) * rowsPerPage + 1;
                const end = Math.min(currentMonthlyPage * rowsPerPage, total);
                return (
                  <div className="text-xs text-muted-foreground mt-2">Showing {start}–{end} of {total} records</div>
                );
              })()}
              {/* Pagination always visible */}
              <div className="mt-4">
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious 
                        onClick={() => setCurrentMonthlyPage(prev => Math.max(prev - 1, 1))}
                        className={currentMonthlyPage === 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                      />
                    </PaginationItem>
                    {Array.from({ length: Math.max(1, Math.ceil(sortedMonthlyRows.filter(row => {
                      if (!searchQuery.trim()) return true;
                      const query = searchQuery.toLowerCase();
                      return (
                        row.employeeName.toLowerCase().includes(query) ||
                        row.department.toLowerCase().includes(query) ||
                        row.month.toLowerCase().includes(query)
                      );
                    }).length / rowsPerPage)) }).map((_, i) => (
                      <PaginationItem key={i}>
                        <PaginationLink 
                          isActive={currentMonthlyPage === i + 1}
                          onClick={() => setCurrentMonthlyPage(i + 1)}
                          className="cursor-pointer"
                        >
                          {i + 1}
                        </PaginationLink>
                      </PaginationItem>
                    ))}
                    <PaginationItem>
                      <PaginationNext 
                        onClick={() => setCurrentMonthlyPage(prev => Math.min(prev + 1, Math.max(1, Math.ceil(sortedMonthlyRows.filter(row => {
                          if (!searchQuery.trim()) return true;
                          const query = searchQuery.toLowerCase();
                          return (
                            row.employeeName.toLowerCase().includes(query) ||
                            row.department.toLowerCase().includes(query) ||
                            row.month.toLowerCase().includes(query)
                          );
                        }).length / rowsPerPage))))}
                        className={currentMonthlyPage === Math.max(1, Math.ceil(sortedMonthlyRows.filter(row => {
                          if (!searchQuery.trim()) return true;
                          const query = searchQuery.toLowerCase();
                          return (
                            row.employeeName.toLowerCase().includes(query) ||
                            row.department.toLowerCase().includes(query) ||
                            row.month.toLowerCase().includes(query)
                          );
                        }).length / rowsPerPage)) ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                      />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
              {/* END Monthly Pagination */}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Audit;

import React, { useState, useMemo } from "react";
import { useAuth } from "@/contexts/auth/useAuth";
import { useDailyOvertimeRecords } from "@/hooks/useQueryHooks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Download, RefreshCw, Search } from "lucide-react";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQueryClient } from "@tanstack/react-query";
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
};

type EmployeeMonthlyData = {
  employeeId: string;
  employeeName: string;
  department: string;
  totalHours: number;
  months: Record<string, number>;
};

type SortDirection = 'asc' | 'desc';
type SortField = 'date' | 'employeeName' | 'department' | 'hours' | 'totalHours';

const Audit = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("day-wise");
  
  // Fetch daily overtime records for the user's company (and department if department_head)
  const companyId = user?.company_id;
  const userRole = user?.role;
  const userDept = user?.department;
  
  // Only pass department if department_head
  const { data: overtimeRecordsResponse, isLoading, error, refetch } = useDailyOvertimeRecords({ 
    companyId: companyId || '', // Empty string if undefined
    department: userRole === 'department_head' ? userDept : undefined,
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
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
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
      .filter((rec: any) => rec.status === 'approved')
      .filter((rec: any) => {
        if (selectedMonth === 'all') return true;
        try {
          const month = new Date(rec.date).getMonth();
          return month === parseInt(selectedMonth);
        } catch (e) {
          console.error('Error parsing date:', rec.date, e);
          return false;
        }
      })
      .map((rec: any) => {
        // Handle nested employee data structure
        let employeeName = rec.employee_name || 'Unknown';
        let department = rec.department || 'Unknown';
        
        // If employees data is available in the nested structure
        if (rec.employees) {
          const employeeData = rec.employees;
          if (Array.isArray(employeeData) && employeeData.length > 0) {
            const emp = employeeData[0];
            const firstName = emp?.first_name || '';
            const lastName = emp?.last_name || '';
            employeeName = `${firstName} ${lastName}`.trim() || employeeName;
            department = emp?.department || department;
          } else if (typeof employeeData === 'object') {
            const firstName = employeeData.first_name || '';
            const lastName = employeeData.last_name || '';
            employeeName = `${firstName} ${lastName}`.trim() || employeeName;
            department = employeeData.department || department;
          }
        }
        
        return {
          date: rec.date,
          employeeId: rec.employee_id,
          employeeName: employeeName,
          department: department,
          hours: rec.hours || 0,
        };
      });
  }, [overtimeRecords, selectedMonth]);

  // Sorting logic
  const sortedDayWiseData = useMemo(() => {
    return [...dayWiseData].sort((a, b) => {
      if (sortField === 'date') {
        return sortDirection === 'asc'
          ? new Date(a.date).getTime() - new Date(b.date).getTime()
          : new Date(b.date).getTime() - new Date(a.date).getTime();
      } else if (sortField === 'hours') {
        return sortDirection === 'asc' ? a.hours - b.hours : b.hours - a.hours;
      } else if (sortField === 'employeeName') {
        return sortDirection === 'asc'
          ? a.employeeName.localeCompare(b.employeeName)
          : b.employeeName.localeCompare(a.employeeName);
      } else if (sortField === 'department') {
        return sortDirection === 'asc'
          ? a.department.localeCompare(b.department)
          : b.department.localeCompare(a.department);
      }
      return 0;
    });
  }, [dayWiseData, sortField, sortDirection]);

  // Group by employee for monthly data
  const monthlyData: EmployeeMonthlyData[] = useMemo(() => {
    if (!overtimeRecords || overtimeRecords.length === 0) {
      return [];
    }
    
    const employeeMap: Record<string, EmployeeMonthlyData> = {};
    
    overtimeRecords
      .filter((rec: any) => rec.status === 'approved')
      .filter((rec: any) => {
        if (selectedMonth === 'all') return true;
        try {
          const month = new Date(rec.date).getMonth();
          return month === parseInt(selectedMonth);
        } catch (e) {
          console.error('Error parsing date:', rec.date, e);
          return false;
        }
      })
      .forEach((rec: any) => {
        const employeeId = rec.employee_id;
        const hours = rec.hours || 0;
        
        if (!employeeId) return;
        
        // Create month label
        let monthLabel = 'Unknown';
        try {
          const date = new Date(rec.date);
          monthLabel = `${date.toLocaleString('default', { month: 'short' })}-${date.getFullYear()}`;
        } catch (e) {
          console.error('Error parsing date for monthly label:', rec.date, e);
        }
        
        // Initialize employee record if not exists
        if (!employeeMap[employeeId]) {
          employeeMap[employeeId] = {
            employeeId,
            employeeName: rec.employee_name || 'Unknown',
            department: rec.department || 'Unknown',
            totalHours: 0,
            months: {}
          };
        }
        
        // Add hours to total
        employeeMap[employeeId].totalHours += hours;
        
        // Add hours to month
        if (!employeeMap[employeeId].months[monthLabel]) {
          employeeMap[employeeId].months[monthLabel] = 0;
        }
        employeeMap[employeeId].months[monthLabel] += hours;
      });
    
    return Object.values(employeeMap);
  }, [overtimeRecords, selectedMonth]);

  // Sorting logic for monthly data
  const sortedMonthlyData = useMemo(() => {
    return [...monthlyData].sort((a, b) => {
      if (sortField === 'employeeName') {
        return sortDirection === 'asc'
          ? a.employeeName.localeCompare(b.employeeName)
          : b.employeeName.localeCompare(a.employeeName);
      } else if (sortField === 'department') {
        return sortDirection === 'asc'
          ? a.department.localeCompare(b.department)
          : b.department.localeCompare(a.department);
      } else if (sortField === 'totalHours') {
        return sortDirection === 'asc' ? a.totalHours - b.totalHours : b.totalHours - a.totalHours;
      }
      return 0;
    });
  }, [monthlyData, sortField, sortDirection]);

  // Function to handle CSV download
  const handleDownload = (data: DayWiseData[] | EmployeeMonthlyData[], filename: string) => {
    try {
      let csvContent = '';
      
      // For day-wise data
      if (data.length > 0 && 'date' in data[0]) {
        csvContent = 'Date,Employee,Department,Hours\n';
        data.forEach(item => {
          csvContent += `${item.date},${item.employeeName},${item.department},${item.hours}\n`;
        });
      } 
      // For monthly data
      else {
        csvContent = 'Employee,Total Hours,Monthly Breakdown\n';
        data.forEach(item => {
          const monthlyBreakdown = Object.entries(item.months)
            .map(([month, hours]) => `${month}: ${hours}`)
            .join('; ');
          csvContent += `${item.employeeName},${item.totalHours},"${monthlyBreakdown}"\n`;
        });
      }
      
      // Create a blob and download link
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `${filename}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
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
      {/* Header with filter and month selection */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Overtime Audit</h2>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={isLoading}
            className="mr-2"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh Data
          </Button>
          <span className="text-sm font-medium">Filter by Month:</span>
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

      {/* Tabs for Day-wise and Monthly views */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value="day-wise">Day Wise</TabsTrigger>
          <TabsTrigger value="monthly">Monthly</TabsTrigger>
        </TabsList>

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
                onClick={() => handleDownload(sortedDayWiseData as any, 'day-wise-overtime')}
                disabled={sortedDayWiseData.length === 0}
              >
                <Download className="mr-2 h-4 w-4" />
                Download
              </Button>
            </CardHeader>
            <CardContent>
              <div className="mb-4 flex items-center">
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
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
              </div>
              <div className="overflow-x-auto rounded-2xl shadow-md min-h-[440px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Employee</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Hours</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sortedDayWiseData.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-4">No overtime records found</TableCell>
                      </TableRow>
                    ) : (
                      sortedDayWiseData
                        .filter(row => {
                          if (!searchQuery.trim()) return true;
                          const query = searchQuery.toLowerCase();
                          return (
                            row.employeeName.toLowerCase().includes(query) ||
                            row.department.toLowerCase().includes(query) ||
                            row.date.toLowerCase().includes(query)
                          );
                        })
                        .slice((currentDayWisePage - 1) * rowsPerPage, currentDayWisePage * rowsPerPage)
                        .map((row, idx) => (
                          <TableRow key={idx}>
                            <TableCell>{row.date}</TableCell>
                            <TableCell>{row.employeeName}</TableCell>
                            <TableCell>{row.department}</TableCell>
                            <TableCell>{row.hours}</TableCell>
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
                    row.date.toLowerCase().includes(query)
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
                        row.date.toLowerCase().includes(query)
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
                            row.date.toLowerCase().includes(query)
                          );
                        }).length / rowsPerPage))))}
                        className={currentDayWisePage === Math.max(1, Math.ceil(sortedDayWiseData.filter(row => {
                          if (!searchQuery.trim()) return true;
                          const query = searchQuery.toLowerCase();
                          return (
                            row.employeeName.toLowerCase().includes(query) ||
                            row.department.toLowerCase().includes(query) ||
                            row.date.toLowerCase().includes(query)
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
                onClick={() => handleDownload(sortedMonthlyData as any, 'monthly-overtime')}
                disabled={sortedMonthlyData.length === 0}
              >
                <Download className="mr-2 h-4 w-4" />
                Download
              </Button>
            </CardHeader>
            <CardContent>
              <div className="mb-4 flex items-center">
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by employee or department..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentMonthlyPage(1);
                    }}
                  />
                </div>
              </div>
              <div className="overflow-x-auto rounded-2xl shadow-md min-h-[440px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Employee</TableHead>
                      <TableHead>Department</TableHead>
                      <TableHead>Total Hours</TableHead>
                      <TableHead>Months</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sortedMonthlyData.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-4">No overtime records found</TableCell>
                      </TableRow>
                    ) : (
                      sortedMonthlyData
                        .filter(row => {
                          if (!searchQuery.trim()) return true;
                          const query = searchQuery.toLowerCase();
                          return (
                            row.employeeName.toLowerCase().includes(query) ||
                            row.department.toLowerCase().includes(query)
                          );
                        })
                        .slice((currentMonthlyPage - 1) * rowsPerPage, currentMonthlyPage * rowsPerPage)
                        .map((row, idx) => (
                          <TableRow key={idx}>
                            <TableCell>{row.employeeName}</TableCell>
                            <TableCell>{row.department}</TableCell>
                            <TableCell>{row.totalHours}</TableCell>
                            <TableCell>
                              {Object.entries(row.months).map(([month, hours]) => (
                                <span key={month} className="mr-2">{month}: {hours}</span>
                              ))}
                            </TableCell>
                          </TableRow>
                        ))
                    )}
                  </TableBody>
                </Table>
              </div>
              {/* Row count info */}
              {(() => {
                const filtered = sortedMonthlyData.filter(row => {
                  if (!searchQuery.trim()) return true;
                  const query = searchQuery.toLowerCase();
                  return (
                    row.employeeName.toLowerCase().includes(query) ||
                    row.department.toLowerCase().includes(query)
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
                    {Array.from({ length: Math.max(1, Math.ceil(sortedMonthlyData.filter(row => {
                      if (!searchQuery.trim()) return true;
                      const query = searchQuery.toLowerCase();
                      return (
                        row.employeeName.toLowerCase().includes(query) ||
                        row.department.toLowerCase().includes(query)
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
                        onClick={() => setCurrentMonthlyPage(prev => Math.min(prev + 1, Math.max(1, Math.ceil(sortedMonthlyData.filter(row => {
                          if (!searchQuery.trim()) return true;
                          const query = searchQuery.toLowerCase();
                          return (
                            row.employeeName.toLowerCase().includes(query) ||
                            row.department.toLowerCase().includes(query)
                          );
                        }).length / rowsPerPage))))}
                        className={currentMonthlyPage === Math.max(1, Math.ceil(sortedMonthlyData.filter(row => {
                          if (!searchQuery.trim()) return true;
                          const query = searchQuery.toLowerCase();
                          return (
                            row.employeeName.toLowerCase().includes(query) ||
                            row.department.toLowerCase().includes(query)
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

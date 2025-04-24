import React, { useState, useMemo } from "react";
import { useAuth } from "@/contexts/auth/useAuth";
import { useDailyOvertimeRecords } from "@/hooks/useQueryHooks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Download, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQueryClient } from "@tanstack/react-query";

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

const EmployeeOvertimeAnalytics = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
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
      .map((rec: any) => ({
        date: rec.date,
        employeeId: rec.employee_id,
        employeeName: rec.employee_name || 'Unknown',
        department: rec.department || 'Unknown',
        hours: rec.hours || 0,
      }));
  }, [overtimeRecords, selectedMonth]);

  // Sorting logic
  const sortedDayWiseData = useMemo(() => {
    return [...dayWiseData].sort((a, b) => {
      if (sortField === 'date') {
        return sortDirection === 'asc'
          ? new Date(a.date).getTime() - new Date(b.date).getTime()
          : new Date(b.date).getTime() - new Date(a.date).getTime();
      } else if (sortField === 'employeeName') {
        return sortDirection === 'asc'
          ? a.employeeName.localeCompare(b.employeeName)
          : b.employeeName.localeCompare(a.employeeName);
      } else if (sortField === 'department') {
        return sortDirection === 'asc'
          ? a.department.localeCompare(b.department)
          : b.department.localeCompare(a.department);
      } else if (sortField === 'hours') {
        return sortDirection === 'asc' ? a.hours - b.hours : b.hours - a.hours;
      }
      return 0;
    });
  }, [dayWiseData, sortField, sortDirection]);

  // Monthly totals per employee
  const monthlyData = useMemo(() => {
    const map: Record<string, EmployeeMonthlyData> = {};
    dayWiseData.forEach((row) => {
      const dateObj = new Date(row.date);
      const month = dateObj.toLocaleString('default', { month: 'short' });
      if (!map[row.employeeId]) {
        map[row.employeeId] = {
          employeeId: row.employeeId,
          employeeName: row.employeeName,
          department: row.department,
          totalHours: 0,
          months: {},
        };
      }
      map[row.employeeId].months[month] = (map[row.employeeId].months[month] || 0) + row.hours;
      map[row.employeeId].totalHours += row.hours;
    });
    return Object.values(map).sort((a, b) => b.totalHours - a.totalHours);
  }, [dayWiseData]);

  // Function to handle table download
  const handleDownload = (data: Record<string, unknown>[], filename: string) => {
    try {
      // Convert data to CSV format
      let csvContent = '';
      
      // For day-wise data
      if (filename.includes('day-wise')) {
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
          <CardTitle>Employee Overtime Analysis</CardTitle>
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
      {/* Filter and month selection */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Overtime Analytics</h2>
          <p className="text-muted-foreground">Comprehensive analysis of overtime metrics across the organization</p>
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

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Day-wise overtime hours */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div>
              <CardTitle className="text-base font-medium">Day-wise Overtime Hours</CardTitle>
              <p className="text-sm text-muted-foreground">Detailed breakdown by date and employee</p>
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
            <div className="max-h-96 overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="cursor-pointer" onClick={() => setSortField('date')}>
                      Date
                    </TableHead>
                    <TableHead className="cursor-pointer" onClick={() => setSortField('employeeName')}>
                      Employee
                    </TableHead>
                    <TableHead className="cursor-pointer" onClick={() => setSortField('department')}>
                      Department
                    </TableHead>
                    <TableHead className="cursor-pointer" onClick={() => setSortField('hours')}>
                      Hours
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedDayWiseData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-4">No overtime records found</TableCell>
                    </TableRow>
                  ) : (
                    sortedDayWiseData.map((row, idx) => (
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
          </CardContent>
        </Card>

        {/* Monthly Employee Totals */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div>
              <CardTitle className="text-base font-medium">Monthly Employee Totals</CardTitle>
              <p className="text-sm text-muted-foreground">Aggregated overtime hours by employee</p>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => handleDownload(monthlyData as any, 'monthly-overtime-totals')}
              disabled={monthlyData.length === 0}
            >
              <Download className="mr-2 h-4 w-4" />
              Download
            </Button>
          </CardHeader>
          <CardContent>
            <div className="max-h-96 overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Total Hours</TableHead>
                    <TableHead>Monthly Breakdown</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {monthlyData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-4">No overtime records found</TableCell>
                    </TableRow>
                  ) : (
                    monthlyData.map((row, idx) => (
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
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default EmployeeOvertimeAnalytics;

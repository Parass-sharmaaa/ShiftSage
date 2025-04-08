
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useOvertime } from "@/contexts/overtime";
import { useAuth } from "@/contexts/auth";

interface DepartmentScheduleTabProps {
  department: string;
}

// Helper function to get current week dates
const getCurrentWeekDates = () => {
  const today = new Date();
  const currentDay = today.getDay();
  const diff = today.getDate() - currentDay + (currentDay === 0 ? -6 : 1);
  
  const monday = new Date(today.setDate(diff));
  
  return Array(7).fill(null).map((_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    return date;
  });
};

const DepartmentScheduleTab = ({ department }: DepartmentScheduleTabProps) => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const { getDepartmentEmployees } = useOvertime();
  const { user } = useAuth();
  const currentWeekDates = getCurrentWeekDates();

  useEffect(() => {
    const loadEmployees = async () => {
      try {
        setLoading(true);
        const deptEmployees = await getDepartmentEmployees(department);
        setEmployees(deptEmployees);
      } catch (error) {
        console.error("Error loading department employees:", error);
      } finally {
        setLoading(false);
      }
    };
    
    loadEmployees();
  }, [department, getDepartmentEmployees]);

  // Format date as YYYY-MM-DD
  const formatDate = (date) => {
    return date.toISOString().split('T')[0];
  };

  // Get day name (e.g., Monday, Tuesday)
  const getDayName = (date) => {
    return date.toLocaleDateString('en-US', { weekday: 'long' });
  };
  
  // Check if a date is today
  const isToday = (date) => {
    const today = new Date();
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear();
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64 mb-4" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Department Schedule (Current Week)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[150px]">Employee</TableHead>
                  {currentWeekDates.map((date) => (
                    <TableHead key={formatDate(date)} className="text-center">
                      <div>{getDayName(date).substring(0, 3)}</div>
                      <div className="text-xs font-normal">
                        {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </div>
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {employees.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      No employees found in this department
                    </TableCell>
                  </TableRow>
                ) : (
                  employees.map((employee) => (
                    <TableRow key={employee.id}>
                      <TableCell className="font-medium">
                        {employee.name || `${employee.first_name} ${employee.last_name}`}
                      </TableCell>
                      {currentWeekDates.map((date) => {
                        // Weekend logic - show as off
                        const isWeekend = date.getDay() === 0 || date.getDay() === 6;
                        
                        // Check for overtime requests on this date for this employee
                        const todayFormatted = formatDate(date);
                        
                        return (
                          <TableCell 
                            key={`${employee.id}-${todayFormatted}`}
                            className={`text-center ${isToday(date) ? 'bg-blue-50 dark:bg-blue-900/20' : ''}`}
                          >
                            {isWeekend ? (
                              <span className="text-muted-foreground">Off</span>
                            ) : (
                              <div className="flex flex-col items-center gap-1">
                                <span>{employee.shift || 'Regular'}</span>
                                {isToday(date) && (
                                  <Badge variant="outline" className="bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100">
                                    Today
                                  </Badge>
                                )}
                              </div>
                            )}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Schedule Legend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 border border-border bg-background"></div>
              <span>Regular Shift</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 border border-border bg-amber-500/10 dark:bg-amber-500/20"></div>
              <span>Overtime Shift</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 border border-border bg-blue-50 dark:bg-blue-900/20"></div>
              <span>Today</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DepartmentScheduleTab;

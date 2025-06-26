import { useCallback, useEffect, useState, useMemo, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/contexts/auth";
import { useOvertime } from "@/contexts/overtime/useOvertime";
import { useNavigate } from "react-router-dom";
import StatMetricCard from "@/components/analytics/StatMetricCard";
import DepartmentComparisonChart from "@/components/analytics/DepartmentComparisonChart";
import DepartmentTrendlineChart from "@/components/analytics/DepartmentTrendlineChart";
import ApprovalStatusDonutChart from "@/components/analytics/ApprovalStatusDonutChart";
import OvertimeReasonDonutChart from "@/components/analytics/OvertimeReasonDonutChart";
import RejectionReasonDonutChart from "@/components/analytics/RejectionReasonDonutChart";
import EmployeeOvertimeTable from "@/components/analytics/EmployeeOvertimeTable";
import DashboardFilters, { DashboardFilters as FilterType } from "@/components/dashboard/DashboardFilters";
import { 
  useDepartmentComparison, 
  useAnalyticsData
} from "@/hooks/useAnalyticsQueryHooks";
import { Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { hasStatusOf } from "@/contexts/overtime/utils/filterUtils";

// Update the DashboardStats type to include trend data
interface EnhancedDashboardStats extends DashboardStats {
  totalHoursTrend?: number;
  approvalRateTrend?: number;
  pendingTrend?: number;
}

import { DashboardStats } from "@/types";

const Index = () => {
  const { user } = useAuth();
  const { getDashboardStats } = useOvertime();
  const [stats, setStats] = useState<EnhancedDashboardStats>({
    totalRequests: 0,
    pendingRequests: 0,
    approvedRequests: 0,
    rejectedRequests: 0,
    totalHours: 0,
    approvedHours: 0,
    totalHoursTrend: 0,
    approvalRateTrend: 0,
    pendingTrend: 0
  });

  // Filter state
  const [currentFilters, setCurrentFilters] = useState<FilterType>({
    timeRange: "30d",
    departments: [],
    statuses: []
  });

  useEffect(() => {
    const loadStats = async () => {
      if (!user) return;
      try {
        const dashboardStats = getDashboardStats();
        setStats(dashboardStats as EnhancedDashboardStats);
      } catch (error) {
        console.error('Error loading dashboard stats:', error);
      }
    };
    
    loadStats();
  }, [user, getDashboardStats]);

  const navigate = useNavigate();

  // Handle click on pending requests card
  const handlePendingRequestsClick = () => {
    navigate('/pending-requests');
  };

  // Get department comparison data from React Query cache
  const { data: departmentComparisonData } = useDepartmentComparison();
  
  // Analytics data hooks
  const { overtimeRequests, employees } = useAnalyticsData();

  // Filter handling
  const handleFiltersChange = useCallback((filters: FilterType) => {
    setCurrentFilters(filters);
  }, []);

  // Apply filters to overtime requests
  const filteredOvertimeRequests = useMemo(() => {
    if (!overtimeRequests) return [];
    
    return overtimeRequests.filter(req => {
      // Department filter - if departments selected, request must be in one of them
      if (currentFilters.departments.length > 0 && !currentFilters.departments.includes(req.department || '')) {
        return false;
      }
      
      // Status filter - if statuses selected, request must be in one of them
      if (currentFilters.statuses.length > 0 && !currentFilters.statuses.includes(req.status || '')) {
        return false;
      }
      
      // Time range filter
      if (currentFilters.timeRange !== "all") {
        const reqDate = new Date(req.date || req.submittedAt || req.submitted_at);
        
        // Skip invalid dates
        if (isNaN(reqDate.getTime())) {
          return false;
        }
        
        const now = new Date();
        
        if (currentFilters.timeRange === "calendar_month") {
          // Current calendar month
          const startOfCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
          const endOfCurrentMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
          if (reqDate < startOfCurrentMonth || reqDate > endOfCurrentMonth) {
            return false;
          }
        } else if (currentFilters.timeRange === "last_calendar_month") {
          // Previous calendar month
          const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
          const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
          if (reqDate < startOfLastMonth || reqDate > endOfLastMonth) {
            return false;
          }
        } else {
          // Existing day-based filters
          const daysBackMap: Record<string, number> = {
            "7d": 7,
            "30d": 30,
            "90d": 90,
            "365d": 365
          };
          const daysBack = daysBackMap[currentFilters.timeRange];
          
          if (daysBack) {
            const cutoffDate = new Date(now.getTime() - (daysBack * 24 * 60 * 60 * 1000));
            if (reqDate < cutoffDate) {
              return false;
            }
          }
        }
      }
      
      return true;
    });
  }, [overtimeRequests, currentFilters]);

  // Generate filtered department comparison data from filtered overtime requests
  const filteredDepartmentData = useMemo(() => {
    if (!filteredOvertimeRequests?.length) return [];
    
    // Group approved requests by department
    const departmentData: { [key: string]: { hours: number, employees: Set<string>, employeeDetails: Map<string, { name: string, hours: number, employee_id?: string }> } } = {};
    
    const approvedRequests = filteredOvertimeRequests.filter(req => req.status === 'approved');
    
    approvedRequests.forEach(req => {
        const requestDepartment = req.department || 'Unknown';
        
        if (!departmentData[requestDepartment]) {
          departmentData[requestDepartment] = { 
            hours: 0, 
            employees: new Set(),
            employeeDetails: new Map()
          };
        }
        
        departmentData[requestDepartment].hours += req.hours || 0;
        
        // Find the employee for this request
        const employee = employees.find(emp => emp.id === req.employeeId || emp.id === req.employee_id);
        if (employee?.id) {
          departmentData[requestDepartment].employees.add(employee.id);
          const currentHours = departmentData[requestDepartment].employeeDetails.get(employee.id)?.hours || 0;
          // Use actual employee_id from database
          const employeeId = employee.employee_id || employee.id;
          departmentData[requestDepartment].employeeDetails.set(employee.id, {
            name: `${employee.firstName || ''} ${employee.lastName || ''}`.trim() || 'Unknown Employee',
            hours: currentHours + (req.hours || 0),
            employee_id: employeeId // Use actual employee_id from database or fallback to id
          });
        }
      });
    
    // Convert to DepartmentComparison format
    return Object.entries(departmentData)
      .map(([dept, data]) => ({
        department: dept,
        hours: data.hours,
        perEmployee: data.employees.size > 0 ? data.hours / data.employees.size : 0,
        employeeBreakdown: Array.from(data.employeeDetails.values())
          .map(emp => ({ name: emp.name, hours: emp.hours, employee_id: emp.employee_id }))
          .sort((a, b) => b.hours - a.hours)
      }))
      .sort((a, b) => b.hours - a.hours);
  }, [filteredOvertimeRequests, employees]);

  // Wrap 'now' in useMemo for stable reference
  const now = useMemo(() => new Date(), []);
  const startOfMonth = useMemo(() => new Date(now.getFullYear(), now.getMonth(), 1), [now]);
  const endOfMonth = useMemo(() => new Date(now.getFullYear(), now.getMonth() + 1, 0), [now]);
  const currentMonthRequests = useMemo(() => {
    if (!filteredOvertimeRequests || !user) return [];
    return filteredOvertimeRequests.filter(req => {
      const reqDate = new Date(req.date || req.submittedAt || req.submitted_at);
      const isCurrentMonth = !isNaN(reqDate.getTime()) && reqDate >= startOfMonth && reqDate <= endOfMonth;
      const isDeptHead = user.role === 'department_head';
      const isOwnDept = !isDeptHead || (user.department && user.department.includes(req.department as string));
      return isCurrentMonth && isOwnDept;
    });
  }, [filteredOvertimeRequests, user, startOfMonth, endOfMonth]);

  // Calculate card values for the current month
  const totalRequestsMonth = currentMonthRequests.length;
  const approvedRequestsMonth = currentMonthRequests.filter(req => req.status === 'approved').length;
  const overtimeHoursMonth = currentMonthRequests.filter(req => req.status === 'approved').reduce((sum, req) => sum + (req.hours || 0), 0);
  const approvalRateMonth = totalRequestsMonth > 0 ? (approvedRequestsMonth / totalRequestsMonth) * 100 : 0;

  // Calculate week-on-week trend for the current month and department
  const weekOnWeekTrendMonth = useMemo(() => {
    // Get the last two weeks in the current month
    const week1Start = new Date(now);
    week1Start.setDate(now.getDate() - 13); // 2 weeks ago
    if (week1Start < startOfMonth) week1Start.setTime(startOfMonth.getTime());
    const week2Start = new Date(now);
    week2Start.setDate(now.getDate() - 6); // 1 week ago
    if (week2Start < startOfMonth) week2Start.setTime(startOfMonth.getTime());

    const week1 = currentMonthRequests.filter(req => {
      const reqDate = new Date(req.date || req.submittedAt || req.submitted_at);
      return reqDate >= week1Start && reqDate < week2Start;
    });
    const week2 = currentMonthRequests.filter(req => {
      const reqDate = new Date(req.date || req.submittedAt || req.submitted_at);
      return reqDate >= week2Start && reqDate <= now;
    });
    const week1Hours = week1.filter(req => req.status === 'approved').reduce((sum, req) => sum + (req.hours || 0), 0);
    const week2Hours = week2.filter(req => req.status === 'approved').reduce((sum, req) => sum + (req.hours || 0), 0);
    if (week1Hours === 0) return 0;
    return ((week2Hours - week1Hours) / week1Hours) * 100;
  }, [currentMonthRequests, startOfMonth, now]);

  const departmentComparisonChartRef = useRef<{ download: () => void }>(null);

  // Calculate pending requests for all time, filtered by department if department head
  const pendingRequestsAll = useMemo(() => {
    if (!filteredOvertimeRequests || !user) return 0;
    
    // For Super Admin, apply the specific filtering logic
    if (user.role === 'super_admin') {
      return filteredOvertimeRequests.filter(req => 
        // 1. status - pending or pending_vp_approval AND role - plant_manager
        (hasStatusOf(req.status, ['pending', 'pending_vp_approval']) && 
         req.created_by_role?.toLowerCase() === 'plant_manager') ||
        // 2. status - pending or pending_vp_approval AND role - department_head AND vp_approval_required = true
        (hasStatusOf(req.status, ['pending', 'pending_vp_approval']) && 
         req.created_by_role?.toLowerCase() === 'department_head' && 
         req.vp_approval_required === true)
      ).length;
    }
    
    // For other roles, use the existing logic
    return filteredOvertimeRequests.filter(req => {
      const isDeptHead = user.role === 'department_head';
      const isOwnDept = !isDeptHead || (user.department && user.department.includes(req.department as string));
      return isOwnDept && (hasStatusOf(req.status, ['pending', 'pending_vp_approval']));
    }).length;
  }, [filteredOvertimeRequests, user]);

  // Check if filters are active
  const hasActiveFilters = useMemo(() => {
    return (
      currentFilters.departments.length > 0 || 
      currentFilters.statuses.length > 0 ||
      currentFilters.timeRange !== "30d"
    );
  }, [currentFilters]);

  return (
    <div className="container mx-auto p-6">
      <section className="mb-10">
        {user ? (
          <div className="space-y-6">
            <div className="flex w-full flex-nowrap gap-x-4">
              <div className="w-1/5">
                <StatMetricCard
                  title={<div className="flex items-center gap-1 whitespace-nowrap">Total Requests
                    <TooltipProvider delayDuration={25}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="h-4 w-4 text-muted-foreground cursor-pointer" />
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs text-xs whitespace-normal px-4 py-2">
                          <div className="font-semibold mb-1">What is this?</div>
                          <div>
                            The total number of overtime requests submitted in the current month, regardless of status.<br /><br />
                            <b>Notes:</b>
                            <ul className="list-disc pl-4">
                              <li>Includes all requests (pending, approved, rejected).</li>
                              <li>Resets at the start of each month.</li>
                            </ul>
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>}
                  value={totalRequestsMonth}
                  icon="productivity"
                  trend={{
                    value: Math.abs(stats.totalHoursTrend || 10),
                    label: "from last month",
                    isPositive: (stats.totalHoursTrend || 0) > 0
                  }}
                />
              </div>
              
              <div 
                className="w-1/5"
                onClick={user?.role !== 'department_head' ? handlePendingRequestsClick : undefined}
              >
                <StatMetricCard
                  title={<div className="flex items-center gap-1 whitespace-nowrap">Pending Approval
                    <TooltipProvider delayDuration={25}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="h-4 w-4 text-muted-foreground cursor-pointer" />
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs text-xs whitespace-normal px-4 py-2">
                          <div className="font-semibold mb-1">What is this?</div>
                          <div>
                            The number of overtime requests currently awaiting approval.<br /><br />
                            <b>Notes:</b>
                            <ul className="list-disc pl-4">
                              <li>Includes requests in 'pending' or 'pending_vp_approval' status.</li>
                              <li>Click to view details (if you have access).</li>
                            </ul>
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>}
                  value={pendingRequestsAll}
                  icon="approval"
                  trend={{
                    value: Math.abs(stats.pendingTrend || 4),
                    label: "since yesterday",
                    isPositive: (stats.pendingTrend || 0) > 0
                  }}
                />
              </div>
              
              <div className="w-1/5">
                <StatMetricCard
                  title={<div className="flex items-center gap-1 whitespace-nowrap">Approval Rate
                    <TooltipProvider delayDuration={25}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="h-4 w-4 text-muted-foreground cursor-pointer" />
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs text-xs whitespace-normal px-4 py-2">
                          <div className="font-semibold mb-1">What is this?</div>
                          <div>
                            The percentage of overtime requests approved out of all requests submitted this month.<br /><br />
                            <b>Notes:</b>
                            <ul className="list-disc pl-4">
                              <li>Calculated as (approved / total) × 100.</li>
                              <li>Resets at the start of each month.</li>
                            </ul>
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>}
                  value={`${approvalRateMonth.toFixed(1)}%`}
                  icon="check"
                  trend={{
                    value: Math.abs(stats.approvalRateTrend || 0.4),
                    label: "since last month",
                    isPositive: (stats.approvalRateTrend || 0) > 0
                  }}
                />
              </div>
              
              <div className="w-1/5">
                <StatMetricCard
                  title={<div className="flex items-center gap-1 whitespace-nowrap">Overtime Hours
                    <TooltipProvider delayDuration={25}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="h-4 w-4 text-muted-foreground cursor-pointer" />
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs text-xs whitespace-normal px-4 py-2">
                          <div className="font-semibold mb-1">What is this?</div>
                          <div>
                            The total number of approved overtime hours for the current month.<br /><br />
                            <b>Notes:</b>
                            <ul className="list-disc pl-4">
                              <li>Only approved requests are counted.</li>
                              <li>Resets at the start of each month.</li>
                            </ul>
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>}
                  value={overtimeHoursMonth.toFixed(1)}
                  icon="hours"
                  trend={{
                    value: Math.abs(stats.totalHoursTrend || 0),
                    label: "this month",
                    isPositive: (stats.totalHoursTrend || 0) > 0
                  }}
                />
              </div>
              
              <div className="w-1/5">
                <StatMetricCard
                  title={<div className="flex items-center gap-1 whitespace-nowrap">Weekly Trend
                    <TooltipProvider delayDuration={25}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="h-4 w-4 text-muted-foreground cursor-pointer" />
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs text-xs whitespace-normal px-4 py-2">
                          <div className="font-semibold mb-1">What is Week on Week Trend?</div>
                          <div>
                            This shows the percentage change in approved overtime hours between the last 7 days and the previous 7 days (within the current month).<br /><br />
                            <b>How it works:</b><br />
                            <ul className="list-disc pl-4">
                              <li>Compares total approved overtime hours in the most recent week to the week before.</li>
                              <li>If last week had 0 hours, trend is shown as 0%.</li>
                              <li>Only approved requests are counted.</li>
                              <li>Large swings can occur if there are very few requests.</li>
                              <li>Trend resets at the start of each month.</li>
                            </ul>
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </div>}
                  value={`${weekOnWeekTrendMonth > 0 ? '+' : ''}${weekOnWeekTrendMonth.toFixed(1)}%`}
                  icon="productivity"
                  trend={{
                    value: Number(weekOnWeekTrendMonth.toFixed(1)),
                    label: "change",
                    isPositive: weekOnWeekTrendMonth > 0
                  }}
                />
              </div>
            </div>
            
            {/* Filters Bar */}
            <div className="sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 border-b shadow-sm mt-4 mb-4 py-3">
              <DashboardFilters 
                onFiltersChange={handleFiltersChange}
                departments={departmentComparisonData?.map(d => d.department) || []}
                isLoading={false}
                className="bg-muted/30 border-2 border-border/80"
              />
            </div>

            {/* Dashboard Layout: 2x2 Donut Grid with Center Bar Chart */}
            <div className="space-y-6">
              {/* Top Row: 2x2 Donut Charts */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Top Left: Department Hours */}
                <DepartmentComparisonChart
                  ref={departmentComparisonChartRef}
                  data={filteredDepartmentData}
                  title="Overtime by Department"
                  hasActiveFilters={hasActiveFilters}
                />
                
                                {/* Top Right: Approval Status */}
                <ApprovalStatusDonutChart
                  requests={filteredOvertimeRequests || []}
                  title="Approved vs Rejected %"
                  isLoading={false}
                  hasActiveFilters={hasActiveFilters}
                />

                {/* Bottom Left: Overtime Reasons */}
                <OvertimeReasonDonutChart
                  requests={filteredOvertimeRequests || []}
                  title="Overtime Reasons"
                  isLoading={false}
                  hasActiveFilters={hasActiveFilters}
                />

                {/* Bottom Right: Rejection Reasons */}
                <RejectionReasonDonutChart
                  requests={filteredOvertimeRequests || []}
                  title="Rejection Reasons"
                  isLoading={false}
                  hasActiveFilters={hasActiveFilters}
                />
              </div>

              {/* Center Row: Department Overtime Distribution Bar Chart */}
              <div className="grid grid-cols-1">
                <DepartmentTrendlineChart
                  requests={filteredOvertimeRequests || []}
                  title="Department Overtime Distribution"
                  isLoading={false}
                  filters={currentFilters}
                />
              </div>
            </div>

            {/* Employee Overtime Data Table */}
            {filteredDepartmentData && (
              <div className="mt-8">
                <EmployeeOvertimeTable
                  data={filteredDepartmentData}
                  isLoading={false}
                />
              </div>
            )}
          </div>
        ) : (
          <Card>
            <CardContent className="p-8 flex justify-center items-center">
              <p>Please sign in to view dashboard</p>
            </CardContent>
          </Card>
        )}
      </section>
    </div>
  );
};

export default Index;

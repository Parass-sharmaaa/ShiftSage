import { useCallback, useEffect, useState, useMemo, useRef, startTransition } from "react";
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

  // Add loading states for heavy computations
  const [isComputingData, setIsComputingData] = useState(false);

  // timeoutRef is used to store the timer ID for deferred computation. This ensures that if handleFiltersChange is called rapidly, only the latest computation is scheduled and previous timers are cleared, preventing redundant executions and potential race conditions.
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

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

  // Filter handling with deferred computation
  const handleFiltersChange = useCallback((filters: FilterType) => {
    setCurrentFilters(filters);
    // Defer heavy computation to next tick to not block UI
    startTransition(() => {
      setIsComputingData(true);
      // Use setTimeout to defer computation and allow UI to update
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        setIsComputingData(false);
        timeoutRef.current = null;
      }, 10);
    });
  }, []);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // Optimized data filtering with early returns and reduced complexity
  const filteredOvertimeRequests = useMemo(() => {
    if (!overtimeRequests?.length) return [];
    
    // Early return for simple cases
    if (currentFilters.departments.length === 0 && 
        currentFilters.statuses.length === 0 && 
        currentFilters.timeRange === "30d") {
      // Apply default 30-day filter only
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      return overtimeRequests.filter(req => {
        const reqDate = new Date(req.date || req.submittedAt || req.submitted_at);
        return !isNaN(reqDate.getTime()) && reqDate >= thirtyDaysAgo;
      });
    }

    // For complex filters, use more efficient approach
    const now = new Date();
    let cutoffDate: Date | null = null;
    
    // Pre-calculate date cutoff once
    if (currentFilters.timeRange !== "all") {
      if (currentFilters.timeRange === "calendar_month") {
        cutoffDate = new Date(now.getFullYear(), now.getMonth(), 1);
      } else if (currentFilters.timeRange === "last_calendar_month") {
        cutoffDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      } else {
        const daysBackMap: Record<string, number> = {
          "7d": 7, "30d": 30, "90d": 90, "365d": 365
        };
        const daysBack = daysBackMap[currentFilters.timeRange];
        if (daysBack) {
          cutoffDate = new Date(now.getTime() - (daysBack * 24 * 60 * 60 * 1000));
        }
      }
    }
    
    return overtimeRequests.filter(req => {
      // Department filter
      if (currentFilters.departments.length > 0 && 
          !currentFilters.departments.includes(req.department || '')) {
        return false;
      }
      
      // Status filter
      if (currentFilters.statuses.length > 0 && 
          !currentFilters.statuses.includes(req.status || '')) {
        return false;
      }
      
      // Time range filter
      if (cutoffDate) {
        const reqDate = new Date(req.date || req.submittedAt || req.submitted_at);
        if (isNaN(reqDate.getTime()) || reqDate < cutoffDate) {
          return false;
        }
      }
      
      return true;
    });
  }, [overtimeRequests, currentFilters]);

  // Optimized department data aggregation with reduced complexity
  const filteredDepartmentData = useMemo(() => {
    if (!filteredOvertimeRequests?.length || !employees?.length) return [];
    
    // Only process approved requests
    const approvedRequests = filteredOvertimeRequests.filter(req => req.status === 'approved');
    if (!approvedRequests.length) return [];
    
    // Create employee lookup map once for performance
    const employeeMap = new Map(
      employees.map(emp => [emp.id, emp])
    );
    
    // Use simpler aggregation approach
    const departmentData = new Map<string, {
      hours: number;
      employees: Set<string>;
      employeeDetails: Map<string, { name: string; hours: number; employee_id?: string }>;
    }>();
    
    // Single pass through approved requests
    for (const req of approvedRequests) {
      const dept = req.department || 'Unknown';
      const hours = req.hours || 0;
      
      if (!departmentData.has(dept)) {
        departmentData.set(dept, {
          hours: 0,
          employees: new Set(),
          employeeDetails: new Map()
        });
      }
      
      const deptData = departmentData.get(dept)!;
      deptData.hours += hours;
      
      // Employee lookup
      const employee = employeeMap.get(req.employeeId || req.employee_id);
      if (employee?.id) {
        deptData.employees.add(employee.id);
        const existing = deptData.employeeDetails.get(employee.id);
        deptData.employeeDetails.set(employee.id, {
          name: existing?.name || `${employee.firstName || ''} ${employee.lastName || ''}`.trim() || 'Unknown Employee',
          hours: (existing?.hours || 0) + hours,
          employee_id: employee.employee_id || employee.id
        });
      }
    }
    
    // Convert to array format
    return Array.from(departmentData.entries())
      .map(([dept, data]) => ({
        department: dept,
        hours: data.hours,
        perEmployee: data.employees.size > 0 ? data.hours / data.employees.size : 0,
        employeeBreakdown: Array.from(data.employeeDetails.values())
          .sort((a, b) => b.hours - a.hours)
      }))
      .sort((a, b) => b.hours - a.hours);
  }, [filteredOvertimeRequests, employees]);

  // Optimized date calculations with better memoization
  const now = useMemo(() => new Date(), []);
  const startOfMonth = useMemo(() => new Date(now.getFullYear(), now.getMonth(), 1), [now]);
  const endOfMonth = useMemo(() => new Date(now.getFullYear(), now.getMonth() + 1, 0), [now]);
  
  // Simplified current month requests calculation
  const currentMonthRequests = useMemo(() => {
    if (!filteredOvertimeRequests?.length || !user) return [];
    
    // Use more efficient filtering
    return filteredOvertimeRequests.filter(req => {
      const reqDate = new Date(req.date || req.submittedAt || req.submitted_at);
      if (isNaN(reqDate.getTime())) return false;
      
      const isCurrentMonth = reqDate >= startOfMonth && reqDate <= endOfMonth;
      
      // Early return for non-department heads
      if (user.role !== 'department_head') return isCurrentMonth;
      
      // Department head filtering
      return isCurrentMonth && user.department?.includes(req.department as string);
    });
  }, [filteredOvertimeRequests, user, startOfMonth, endOfMonth]);

  // Pre-calculate month values to avoid repeated filtering
  const monthlyStats = useMemo(() => {
    const total = currentMonthRequests.length;
    const approved = currentMonthRequests.filter(req => req.status === 'approved');
    const approvedCount = approved.length;
    const hours = approved.reduce((sum, req) => sum + (req.hours || 0), 0);
    const approvalRate = total > 0 ? (approvedCount / total) * 100 : 0;
    
    return { total, approvedCount, hours, approvalRate };
  }, [currentMonthRequests]);

  // Simplified week-on-week trend calculation
  const weekOnWeekTrendMonth = useMemo(() => {
    if (!currentMonthRequests.length) return 0;
    
    const sevenDaysAgo = new Date(now.getTime() - (7 * 24 * 60 * 60 * 1000));
    const fourteenDaysAgo = new Date(now.getTime() - (14 * 24 * 60 * 60 * 1000));
    
    const thisWeekHours = currentMonthRequests
      .filter(req => {
        const reqDate = new Date(req.date || req.submittedAt || req.submitted_at);
        return !isNaN(reqDate.getTime()) && reqDate >= sevenDaysAgo && req.status === 'approved';
      })
      .reduce((sum, req) => sum + (req.hours || 0), 0);
      
    const lastWeekHours = currentMonthRequests
      .filter(req => {
        const reqDate = new Date(req.date || req.submittedAt || req.submitted_at);
        return !isNaN(reqDate.getTime()) && reqDate >= fourteenDaysAgo && reqDate < sevenDaysAgo && req.status === 'approved';
      })
      .reduce((sum, req) => sum + (req.hours || 0), 0);
    
    return lastWeekHours === 0 ? 0 : ((thisWeekHours - lastWeekHours) / lastWeekHours) * 100;
  }, [currentMonthRequests, now]);

  const departmentComparisonChartRef = useRef<{ download: () => void }>(null);

  // Optimized pending requests calculation
  const pendingRequestsAll = useMemo(() => {
    if (!filteredOvertimeRequests?.length || !user) return 0;
    
    const pendingStatuses = ['pending', 'pending_vp_approval'];
    
    if (user.role === 'super_admin') {
      return filteredOvertimeRequests.filter(req => 
        pendingStatuses.includes(req.status) && (
          (req.created_by_role?.toLowerCase() === 'plant_manager') ||
          (req.created_by_role?.toLowerCase() === 'department_head' && req.vp_approval_required === true)
        )
      ).length;
    }
    
    return filteredOvertimeRequests.filter(req => {
      if (!pendingStatuses.includes(req.status)) return false;
      
      // For department heads, filter by department
      if (user.role === 'department_head') {
        return user.department?.includes(req.department as string);
      }
      
      return true;
    }).length;
  }, [filteredOvertimeRequests, user]);

  // Simple filters check
  const hasActiveFilters = useMemo(() => (
    currentFilters.departments.length > 0 || 
    currentFilters.statuses.length > 0 ||
    currentFilters.timeRange !== "30d"
  ), [currentFilters]);

  // Use the pre-calculated values
  const { total: totalRequestsMonth, hours: overtimeHoursMonth, approvalRate: approvalRateMonth } = monthlyStats;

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
                {isComputingData ? (
                  <Card>
                    <CardContent className="p-6">
                      <div className="space-y-4">
                        <div className="animate-pulse">
                          <div className="h-4 bg-gray-200 rounded w-32 mb-4"></div>
                          <div className="w-24 h-24 bg-gray-200 rounded-full mx-auto mb-2"></div>
                          <div className="h-3 bg-gray-200 rounded w-16 mx-auto"></div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <DepartmentComparisonChart
                    ref={departmentComparisonChartRef}
                    data={filteredDepartmentData}
                    title="Overtime by Department"
                    hasActiveFilters={hasActiveFilters}
                  />
                )}
                
                {/* Top Right: Approval Status */}
                {isComputingData ? (
                  <Card>
                    <CardContent className="p-6">
                      <div className="space-y-4">
                        <div className="animate-pulse">
                          <div className="h-4 bg-gray-200 rounded w-32 mb-4"></div>
                          <div className="w-24 h-24 bg-gray-200 rounded-full mx-auto mb-2"></div>
                          <div className="h-3 bg-gray-200 rounded w-16 mx-auto"></div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <ApprovalStatusDonutChart
                    requests={filteredOvertimeRequests || []}
                    title="Approved vs Rejected %"
                    isLoading={false}
                    hasActiveFilters={hasActiveFilters}
                  />
                )}

                {/* Bottom Left: Overtime Reasons */}
                {isComputingData ? (
                  <Card>
                    <CardContent className="p-6">
                      <div className="space-y-4">
                        <div className="animate-pulse">
                          <div className="h-4 bg-gray-200 rounded w-32 mb-4"></div>
                          <div className="w-24 h-24 bg-gray-200 rounded-full mx-auto mb-2"></div>
                          <div className="h-3 bg-gray-200 rounded w-16 mx-auto"></div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <OvertimeReasonDonutChart
                    requests={filteredOvertimeRequests || []}
                    title="Overtime Reasons"
                    isLoading={false}
                    hasActiveFilters={hasActiveFilters}
                  />
                )}

                {/* Bottom Right: Rejection Reasons */}
                {isComputingData ? (
                  <Card>
                    <CardContent className="p-6">
                      <div className="space-y-4">
                        <div className="animate-pulse">
                          <div className="h-4 bg-gray-200 rounded w-32 mb-4"></div>
                          <div className="w-24 h-24 bg-gray-200 rounded-full mx-auto mb-2"></div>
                          <div className="h-3 bg-gray-200 rounded w-16 mx-auto"></div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <RejectionReasonDonutChart
                    requests={filteredOvertimeRequests || []}
                    title="Rejection Reasons"
                    isLoading={false}
                    hasActiveFilters={hasActiveFilters}
                  />
                )}
              </div>

              {/* Center Row: Department Overtime Distribution Bar Chart */}
              <div className="grid grid-cols-1">
                {isComputingData ? (
                  <Card>
                    <CardContent className="p-6">
                      <div className="space-y-4">
                        <div className="animate-pulse">
                          <div className="h-4 bg-gray-200 rounded w-48 mb-4"></div>
                          <div className="h-[300px] bg-gray-200 rounded"></div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <DepartmentTrendlineChart
                    requests={filteredOvertimeRequests || []}
                    title="Department Overtime Distribution"
                    isLoading={false}
                    filters={currentFilters}
                  />
                )}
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

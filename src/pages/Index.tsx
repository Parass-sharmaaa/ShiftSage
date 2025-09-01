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
  const [, setStats] = useState<EnhancedDashboardStats>({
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

  // Helper function to check if user can access pending requests
  const canAccessPendingRequests = useMemo(() => {
    return user?.role === 'plant_manager' || 
           user?.role === 'hr' || 
           user?.role === 'super_admin' || 
           user?.role === 'department_head';
  }, [user?.role]);

  // Handle click on pending requests card
  const handlePendingRequestsClick = () => {
    // Only allow roles that can actually view pending requests
    if (canAccessPendingRequests) {
      navigate('/pending-requests');
    }
  };

  // Compute start/end date from currentFilters.timeRange for server-side filtering
  const computedDateRange = useMemo(() => {
    const range = currentFilters.timeRange;
    const today = new Date();
    const end = new Date(today);
    end.setHours(23, 59, 59, 999);
    const start = new Date(today);
    if (range === 'all') {
      // Do not pass dates to fetch all on server efficiently
      return { start: undefined as string | undefined, end: undefined as string | undefined };
    }
    if (range === '365d') {
      start.setDate(start.getDate() - 365 + 1);
    } else if (range === '90d') {
      start.setDate(start.getDate() - 90 + 1);
    } else if (range === '30d') {
      start.setDate(start.getDate() - 30 + 1);
    } else if (range === '7d') {
      start.setDate(start.getDate() - 7 + 1);
    } else if (range === 'calendar_month') {
      start.setDate(1);
    } else if (range === 'last_calendar_month') {
      // last month
      start.setMonth(start.getMonth() - 1, 1);
      end.setMonth(end.getMonth(), 0);
    } else {
      start.setDate(start.getDate() - 30 + 1);
    }
    start.setHours(0, 0, 0, 0);
    const toIso = (d: Date) => d.toISOString().split('T')[0];
    return { start: toIso(start), end: toIso(end) };
  }, [currentFilters.timeRange]);

  // Analytics data hooks with server-side date filtering for CHARTS ONLY
  const { overtimeRequests: chartOvertimeRequests, employees } = useAnalyticsData({
    startDate: computedDateRange.start,
    endDate: computedDateRange.end,
  });

  // Get UNFILTERED data for top cards (always current month)
  const { overtimeRequests: unfilteredOvertimeRequests } = useAnalyticsData({
    startDate: undefined, // No date filter for top cards
    endDate: undefined,
  });

  // Use unfiltered data for top cards, filtered data for charts
  const overtimeRequests = unfilteredOvertimeRequests || []; // For top cards

  // Build department list from requests to ensure all departments with data appear in the filter
  const availableDepartments = useMemo(() => {
    const unique = new Set<string>();
    (chartOvertimeRequests || []).forEach((req: any) => {
      const dep = (req.department || '').trim();
      if (dep) unique.add(dep);
    });
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [chartOvertimeRequests]);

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
        timeoutRef.current = null;
      }
    };
  }, []);

  // Optimized data filtering with early returns and reduced complexity
  const filteredOvertimeRequests = useMemo(() => {
    if (!chartOvertimeRequests?.length) return [];
    
    // Only apply department and status filters, never restrict by date
    return chartOvertimeRequests.filter((req: any) => {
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
      // No date filter applied
      return true;
    });
  }, [chartOvertimeRequests, currentFilters]);

  // Optimized department data aggregation with reduced complexity
  const filteredDepartmentData = useMemo(() => {
    if (!filteredOvertimeRequests?.length || !employees?.length) return [];
    
    // Only process approved requests
    const approvedRequests = filteredOvertimeRequests.filter((req: any) => req.status === 'approved');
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
      const dept = (req as any).department || 'Unknown';
      const hours = (req as any).hours || 0;
      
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
      const employee = employeeMap.get((req as any).employeeId || (req as any).employee_id);
      if (employee?.id) {
        deptData.employees.add(employee.id as string);
        const existing = deptData.employeeDetails.get(employee.id as string);
        deptData.employeeDetails.set(employee.id as string, {
          name: existing?.name || `${employee.firstName || ''} ${employee.lastName || ''}`.trim() || 'Unknown Employee',
          hours: (existing?.hours || 0) + hours,
          employee_id: (employee.employee_id as string) || (employee.id as string)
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
  
  // Simplified current month requests calculation - ALWAYS for current month regardless of filters
  const currentMonthRequests = useMemo(() => {
    if (!overtimeRequests?.length || !user) return [];
    
    // Use more efficient filtering - ALWAYS current month, never affected by date filters
    return overtimeRequests.filter((req: any) => {
      const reqDate = new Date(req.date || req.submittedAt || req.submitted_at);
      if (isNaN(reqDate.getTime())) return false;
      
      const isCurrentMonth = reqDate >= startOfMonth && reqDate <= endOfMonth;
      
      // Early return for non-department heads
      if (user.role !== 'department_head') return isCurrentMonth;
      
      // Department head filtering
      return isCurrentMonth && user.department?.includes((req as any).department as string);
    });
  }, [overtimeRequests, user, startOfMonth, endOfMonth]); // Note: removed filteredOvertimeRequests dependency

  // Pre-calculate month values to avoid repeated filtering
  const monthlyStats = useMemo(() => {
    const total = currentMonthRequests.length;
    const approved = currentMonthRequests.filter((req: any) => req.status === 'approved');
    const approvedCount = approved.length;
    const hours = approved.reduce((sum: number, req: any) => sum + (req.hours || 0), 0);
    const approvalRate = total > 0 ? (approvedCount / total) * 100 : 0;
    
    return { total, approvedCount, hours, approvalRate };
  }, [currentMonthRequests]);

  // Simplified week-on-week trend calculation
  const weekOnWeekTrendMonth = useMemo(() => {
    if (!currentMonthRequests.length) return 0;
    
    const sevenDaysAgo = new Date(now.getTime() - (7 * 24 * 60 * 60 * 1000));
    const fourteenDaysAgo = new Date(now.getTime() - (14 * 24 * 60 * 60 * 1000));
    
    const thisWeekHours = currentMonthRequests
      .filter((req: any) => {
        const reqDate = new Date(req.date || req.submittedAt || req.submitted_at);
        return !isNaN(reqDate.getTime()) && reqDate >= sevenDaysAgo && req.status === 'approved';
      })
      .reduce((sum: number, req: any) => sum + (req.hours || 0), 0);
      
    const lastWeekHours = currentMonthRequests
      .filter((req: any) => {
        const reqDate = new Date(req.date || req.submittedAt || req.submitted_at);
        return !isNaN(reqDate.getTime()) && reqDate >= fourteenDaysAgo && reqDate < sevenDaysAgo && req.status === 'approved';
      })
      .reduce((sum: number, req: any) => sum + (req.hours || 0), 0);
    
    return lastWeekHours === 0 ? 0 : ((thisWeekHours - lastWeekHours) / lastWeekHours) * 100;
  }, [currentMonthRequests, now]);

  const departmentComparisonChartRef = useRef<{ download: () => void }>(null);

  // Optimized pending requests calculation - ALWAYS for current month regardless of filters
  const pendingRequestsAll = useMemo(() => {
    if (!overtimeRequests?.length || !user) return 0;
    
    const pendingStatuses = ['pending', 'pending_vp_approval', 'pending_dh_approval', 'pending_pm_approval'];
    
    if (user.role === 'super_admin') {
      return overtimeRequests.filter((req: any) => 
        pendingStatuses.includes(req.status) && (
          (req.created_by_role?.toLowerCase() === 'plant_manager') ||
          (req.created_by_role?.toLowerCase() === 'department_head' && req.vp_approval_required === true)
        )
      ).length;
    }
    
    return overtimeRequests.filter((req: any) => {
      if (!pendingStatuses.includes(req.status)) return false;
      
      // For department heads, filter by department
      if (user.role === 'department_head') {
        return user.department?.includes(req.department as string);
      }
      
      return true;
    }).length;
  }, [overtimeRequests, user]); // Note: removed filteredOvertimeRequests dependency

  // Simple filters check
  const hasActiveFilters = useMemo(() => (
    currentFilters.departments.length > 0 || 
    currentFilters.statuses.length > 0 ||
    currentFilters.timeRange !== "30d"
  ), [currentFilters]);

  // Use the pre-calculated values
  const { total: totalRequestsMonth, hours: overtimeHoursMonth, approvalRate: approvalRateMonth } = monthlyStats;

  // Compute real trend metrics from actual data
  const trends = useMemo(() => {
    // Helper: group requests by month (YYYY-MM)
    const groupByMonth = (reqs: typeof overtimeRequests) => {
      const map = new Map<string, { total: number; approved: number; hours: number; pending: number }>();
      for (const req of reqs) {
        const d = new Date((req as any).date || (req as any).submittedAt || (req as any).submitted_at);
        if (isNaN(d.getTime())) continue;
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        if (!map.has(key)) map.set(key, { total: 0, approved: 0, hours: 0, pending: 0 });
        const entry = map.get(key)!;
        entry.total += 1;
        if ((req as any).status === 'approved') {
          entry.approved += 1;
          entry.hours += (req as any).hours || 0;
        }
        if ((req as any).status === 'pending' || (req as any).status === 'pending_vp_approval') {
          entry.pending += 1;
        }
      }
      return map;
    };

    const byMonth = groupByMonth(overtimeRequests || []); // Use original data for trends, not filtered

    // Determine current and previous month keys
    const now = new Date();
    const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const prevKey = `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}`;

    const cur = byMonth.get(monthKey) || { total: 0, approved: 0, hours: 0, pending: 0 };
    const prevM = byMonth.get(prevKey) || { total: 0, approved: 0, hours: 0, pending: 0 };

    // Total Requests MoM
    const totalReqTrend = prevM.total > 0 ? ((cur.total - prevM.total) / prevM.total) * 100 : 0;

    // Approval Rate MoM
    const curRate = cur.total > 0 ? (cur.approved / cur.total) * 100 : 0;
    const prevRate = prevM.total > 0 ? (prevM.approved / prevM.total) * 100 : 0;
    const approvalRateTrend = prevRate !== 0 ? ((curRate - prevRate) / prevRate) * 100 : 0;

    // Pending DoD
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
    const isSameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
    let pendingToday = 0;
    let pendingYesterday = 0;
    for (const req of overtimeRequests || []) {
      const d = new Date((req as any).date || (req as any).submittedAt || (req as any).submitted_at);
      if (isNaN(d.getTime())) continue;
      const isPending = (req as any).status === 'pending' || (req as any).status === 'pending_vp_approval';
      if (!isPending) continue;
      if (isSameDay(d, today)) pendingToday += 1;
      else if (isSameDay(d, yesterday)) pendingYesterday += 1;
    }
    const pendingTrend = pendingYesterday > 0 ? ((pendingToday - pendingYesterday) / pendingYesterday) * 100 : 0;

    return {
      totalReqTrend,
      approvalRateTrend,
      pendingTrend
    };
  }, [overtimeRequests]);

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
                    value: Math.abs(Number(trends.totalReqTrend.toFixed(1))),
                    label: "from last month",
                    isPositive: trends.totalReqTrend > 0
                  }}
                />
              </div>
              
              <div 
                className="w-1/5"
                onClick={handlePendingRequestsClick}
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
                    value: Math.abs(Number(trends.pendingTrend.toFixed(1))),
                    label: "since yesterday",
                    isPositive: trends.pendingTrend > 0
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
                    value: Math.abs(Number(trends.approvalRateTrend.toFixed(1))),
                    label: "since last month",
                    isPositive: trends.approvalRateTrend > 0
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
                    value: 0,
                    label: "this month",
                    isPositive: false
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
                departments={availableDepartments}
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
                    title="Department Overtime"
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
                    requests={filteredOvertimeRequests as any || []}
                    title="Approve vs Reject %"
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
                    requests={filteredOvertimeRequests as any}
                    title="Overtime Approved"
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
                    requests={filteredOvertimeRequests as any || []}
                    title="Overtime Rejected"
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
                    requests={filteredOvertimeRequests as any || []}
                    title="Department Overtime Distribution"
                    isLoading={false}
                    filters={currentFilters}
                  />
                )}
              </div>


            </div>

            {/* Employee Overtime Data Table */}
            {filteredOvertimeRequests && (
              <div className="mt-8">
                <EmployeeOvertimeTable
                  data={filteredOvertimeRequests as any}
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


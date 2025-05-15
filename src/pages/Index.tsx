import { useEffect, useState, useMemo, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/contexts/auth";
import { useOvertime } from "@/contexts/overtime/useOvertime";
import { useNavigate } from "react-router-dom";
import StatMetricCard from "@/components/analytics/StatMetricCard";
import DepartmentComparisonChart from "@/components/analytics/DepartmentComparisonChart";
import MonthlyOvertimeBarChart from "@/components/analytics/MonthlyOvertimeBarChart";
import ApprovalStatusBarChart from "@/components/analytics/ApprovalStatusBarChart";
import DepartmentTrendlineChart from "@/components/analytics/DepartmentTrendlineChart";
import { 
  useDepartmentComparison, 
  useAnalyticsData
} from "@/hooks/useAnalyticsQueryHooks";
import { Button } from "@/components/ui/button";
import { Download, RefreshCw, Info } from "lucide-react";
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
  const { overtimeRequests } = useAnalyticsData();

  // Wrap 'now' in useMemo for stable reference
  const now = useMemo(() => new Date(), []);
  const startOfMonth = useMemo(() => new Date(now.getFullYear(), now.getMonth(), 1), [now]);
  const endOfMonth = useMemo(() => new Date(now.getFullYear(), now.getMonth() + 1, 0), [now]);
  const currentMonthRequests = useMemo(() => {
    if (!overtimeRequests || !user) return [];
    return overtimeRequests.filter(req => {
      const reqDate = new Date(req.date || req.submittedAt || req.submitted_at);
      const isCurrentMonth = !isNaN(reqDate.getTime()) && reqDate >= startOfMonth && reqDate <= endOfMonth;
      const isDeptHead = user.role === 'department_head';
      const isOwnDept = !isDeptHead || (user.department && user.department.includes(req.department as string));
      return isCurrentMonth && isOwnDept;
    });
  }, [overtimeRequests, user, startOfMonth, endOfMonth]);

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

  // Filter approved requests for the monthly overtime chart
  const approvedOvertimeRequests = useMemo(() => {
    if (!overtimeRequests) return [];
    return overtimeRequests.filter(req => req.status === 'approved');
  }, [overtimeRequests]);
  
  const departmentComparisonChartRef = useRef<{ download: () => void }>(null);

  // Calculate pending requests for all time, filtered by department if department head
  const pendingRequestsAll = useMemo(() => {
    if (!overtimeRequests || !user) return 0;
    return overtimeRequests.filter(req => {
      const isDeptHead = user.role === 'department_head';
      const isOwnDept = !isDeptHead || (user.department && user.department.includes(req.department as string));
      return isOwnDept && (req.status === 'pending' || req.status === 'pending_vp_approval');
    }).length;
  }, [overtimeRequests, user]);

  return (
    <div className="container mx-auto p-6">
      <section className="mb-10">
        {user ? (
          <div className="space-y-8">
            <div className="flex flex-wrap gap-4">
              {/* Total Requests this month */}
              <div className="flex-1 min-w-[200px] flex">
                <StatMetricCard
                  title={<div className="flex items-center gap-1">Total Requests (Month)
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="h-4 w-4 text-muted-foreground cursor-pointer" />
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs text-xs">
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
                  className="w-full h-full flex flex-col justify-center"
                />
              </div>
              
              {/* Requests Pending Approval - Clickable only for specific roles */}
              <div 
                onClick={user?.role !== 'department_head' ? handlePendingRequestsClick : undefined}
                className={`flex-1 min-w-[200px] flex ${user?.role !== 'department_head' ? 'cursor-pointer transition-transform hover:scale-105' : ''}`}
              >
                <StatMetricCard
                  title={<div className="flex items-center gap-1">Pending Approval
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="h-4 w-4 text-muted-foreground cursor-pointer" />
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs text-xs">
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
                  className="w-full h-full flex flex-col justify-center"
                />
              </div>
              
              {/* Approval Rate this month */}
              <div className="flex-1 min-w-[200px] flex">
                <StatMetricCard
                  title={<div className="flex items-center gap-1">Approval Rate (Month)
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="h-4 w-4 text-muted-foreground cursor-pointer" />
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs text-xs">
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
                  className="w-full h-full flex flex-col justify-center"
                />
              </div>
              
              {/* Total Overtime Hours this month */}
              <div className="flex-1 min-w-[200px] flex">
                <StatMetricCard
                  title={<div className="flex items-center gap-1">Overtime Hours (Month)
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="h-4 w-4 text-muted-foreground cursor-pointer" />
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs text-xs">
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
                  className="w-full h-full flex flex-col justify-center"
                />
              </div>
              
              {/* Week on Week Trend */}
              <div className="flex-1 min-w-[200px] flex">
                <StatMetricCard
                  title={<div className="flex items-center gap-1">Week on Week Trend
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Info className="h-4 w-4 text-muted-foreground cursor-pointer" />
                        </TooltipTrigger>
                        <TooltipContent className="max-w-xs text-xs">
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
                  className="w-full h-full flex flex-col justify-center"
                />
              </div>
            </div>
            
            {/* Department Comparison and Monthly Overtime Charts */}
            <div className="grid gap-6 md:grid-cols-2">
              {/* Department Comparison Chart */}
              <div className="border rounded-lg overflow-hidden">
                <div className="flex items-center justify-between p-4 border-b">
                  <h3 className="text-lg font-medium">Monthly Department Comparison</h3>
                </div>
                <div className="p-4 relative">
                  <div className="absolute right-4 top-0">
                    <Button variant="ghost" size="icon" onClick={() => departmentComparisonChartRef.current?.download()}>
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                  {departmentComparisonData && (
                    <DepartmentComparisonChart
                      ref={departmentComparisonChartRef}
                      data={departmentComparisonData}
                      standalone={true}
                    />
                  )}
                </div>
              </div>
              
              {/* Monthly Overtime Chart */}
              <div className="border rounded-lg overflow-hidden">
                <div className="flex items-center justify-between p-4 border-b">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-medium">Monthly Overtime</h3>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() => {
                        // Force a refresh of the analytics data
                        window.location.reload();
                      }}
                    >
                      <RefreshCw className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="p-4 relative">
                  <div className="absolute right-4 top-0">
                    <Button 
                      variant="ghost" 
                      size="icon"
                      onClick={() => {
                        // Create a temporary element to trigger the download
                        const tempButton = document.createElement('button');
                        tempButton.setAttribute('data-download-monthly-chart', 'true');
                        document.body.appendChild(tempButton);
                        tempButton.click();
                        document.body.removeChild(tempButton);
                      }}
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                  {approvedOvertimeRequests.length > 0 ? (
                    <MonthlyOvertimeBarChart
                      requests={approvedOvertimeRequests}
                      standalone={true}
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center h-[350px] text-center">
                      <p className="text-muted-foreground mb-2">No overtime data available</p>
                      <p className="text-sm text-muted-foreground">Submit approved overtime requests to see monthly trends</p>
                    </div>
                  )}
                </div>
              </div>
            </div>


            
            {/* Department Trendline and Approval Status Charts */}
            <div className="grid gap-6 md:grid-cols-2">
              {/* Department Trendline Chart */}
              <div className="border rounded-lg overflow-hidden bg-card">
                <div className="flex items-center justify-between p-4">
                  <h3 className="text-lg font-medium">Trend per Department</h3>
                </div>
                <div>
                  {overtimeRequests && overtimeRequests.length > 0 ? (
                    <DepartmentTrendlineChart
                      requests={overtimeRequests.filter(req => req.status === 'approved')}
                      title=""
                      description=""
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center h-64 text-center text-muted-foreground">
                      <p>No department trend data available.</p>
                      <p className="text-sm">Data will appear here once overtime requests are processed.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Approval Status Chart */}
              <div className="border rounded-lg overflow-hidden bg-card">
                <div className="flex items-center justify-between p-4">
                  <h3 className="text-lg font-medium">Approved vs Rejected</h3>
                </div>
                <div>
                  {overtimeRequests && overtimeRequests.length > 0 ? (
                    <ApprovalStatusBarChart
                      requests={overtimeRequests}
                      title=""
                      description=""
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center h-64 text-center text-muted-foreground">
                      <p>No approval data available.</p>
                      <p className="text-sm">Data will appear here once overtime requests are processed.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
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

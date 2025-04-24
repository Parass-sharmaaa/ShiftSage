import { useEffect, useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Download, RefreshCw } from "lucide-react";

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
  const [loading, setLoading] = useState(true);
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
      setLoading(true);
      try {
        const dashboardStats = getDashboardStats();
        setStats(dashboardStats as EnhancedDashboardStats);
      } catch (error) {
        console.error('Error loading dashboard stats:', error);
      } finally {
        setLoading(false);
      }
    };
    
    loadStats();
  }, [user, getDashboardStats]);

  const navigate = useNavigate();

  // Get week-on-week trend from stats
  const weekOnWeekTrend = stats.totalHoursTrend || 5.2; // Use 5.2% as fallback

  // Handle click on pending requests card
  const handlePendingRequestsClick = () => {
    navigate('/pending-requests');
  };

  // Get department comparison data from React Query cache
  const { data: departmentComparisonData, isLoading: isDeptComparisonLoading } = useDepartmentComparison();
  
  // Analytics data hooks
  const { overtimeRequests, isLoading: isAnalyticsLoading } = useAnalyticsData();

  // Filter approved requests for the monthly overtime chart
  const approvedOvertimeRequests = useMemo(() => {
    if (!overtimeRequests) return [];
    return overtimeRequests.filter(req => req.status === 'approved');
  }, [overtimeRequests]);
  
  return (
    <div className="container mx-auto p-6">
      <section className="mb-10">
        {user ? (
          <div className="space-y-8">
            <div className="flex flex-wrap gap-4">
              {/* Total Requests this month */}
              <div className="flex-1 min-w-[200px] flex">
                <StatMetricCard
                  title="Total Requests this month"
                  value={stats.totalRequests || 0}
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
                onClick={user?.role !== 'department_head' && user?.role !== 'hr' ? handlePendingRequestsClick : undefined} 
                className={`flex-1 min-w-[200px] flex ${user?.role !== 'department_head' && user?.role !== 'hr' ? 'cursor-pointer transition-transform hover:scale-105' : ''}`}
              >
                <StatMetricCard
                  title="Requests Pending Approval"
                  value={stats.pendingRequests || 0}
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
                  title="Approval Rate this month"
                  value={`${((stats.approvedRequests / (stats.totalRequests || 1)) * 100).toFixed(1)}%`}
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
                  title="Total Overtime Hours this month"
                  value={stats.totalHours.toFixed(1)}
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
                  title="Week on Week Trend"
                  value={`${weekOnWeekTrend > 0 ? '+' : ''}${weekOnWeekTrend}%`}
                  icon="productivity"
                  trend={{
                    value: weekOnWeekTrend,
                    label: "change",
                    isPositive: weekOnWeekTrend > 0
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
                  <h3 className="text-lg font-medium">Department Comparison</h3>
                  <Button variant="outline" size="icon">
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
                
                <div className="p-4">
                  {departmentComparisonData && (
                    <DepartmentComparisonChart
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
                  <Button 
                    variant="outline" 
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
                
                <div className="p-4">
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
                  <Button variant="ghost" size="icon">
                    <Download className="h-4 w-4" />
                  </Button>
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
                  <Button variant="ghost" size="icon">
                    <Download className="h-4 w-4" />
                  </Button>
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

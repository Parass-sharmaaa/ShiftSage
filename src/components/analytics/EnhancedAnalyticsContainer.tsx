import React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DepartmentComparison, AnalyticsSummary } from "@/types";
import DepartmentComparisonChart from './DepartmentComparisonChart'
import MonthlyOvertimeBarChart from './MonthlyOvertimeBarChart'
import ApprovalStatusBarChart from "./ApprovalStatusBarChart"
import DepartmentTrendlineChart from "./DepartmentTrendlineChart"
import EmployeeOvertimeAnalytics from "./EmployeeOvertimeAnalytics"
import StatMetricCard from './StatMetricCard'
import { useOvertime } from "@/contexts/overtime/useOvertime"

interface EnhancedAnalyticsContainerProps {
  // Removed unused productivityMetrics prop
  analyticsSummary: AnalyticsSummary
  departmentComparison: DepartmentComparison[]
  chartsReady: boolean
}

const EnhancedAnalyticsContainer = ({
  analyticsSummary,
  departmentComparison,
  chartsReady
}: EnhancedAnalyticsContainerProps) => {
  // Get the overtime requests directly from the context
  const { overtimeRequests } = useOvertime();
  
  // Use a more visually stable loading state with skeleton UI
  if (!chartsReady) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 rounded-lg bg-muted/50"></div>
          ))}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2].map((i) => (
            <div key={i} className="h-96 rounded-lg bg-muted/50"></div>
          ))}
        </div>
      </div>
    )
  }
  
  return (
    <div className="space-y-6">
      {/* Main Tabs - Using Shadcn UI Tabs component with renamed tabs */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="bg-muted p-1 rounded-lg">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
          <TabsTrigger value="employee_overtime">Employee Overtime</TabsTrigger>
        </TabsList>
        
        {/* Overview Tab Content */}
        <TabsContent value="overview">
          <div className="space-y-6">
            {/* Analytics Summary Cards */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
              <StatMetricCard
                title="Avg. Overtime Hours/Employee"
                value={analyticsSummary.avgOvertimeHoursPerEmployee}
                trend={{
                  value: analyticsSummary.avgOvertimeHoursTrend,
                  label: "from last month",
                  isPositive: analyticsSummary.avgOvertimeHoursTrend > 0
                }}
                icon="hours"
              />
              <StatMetricCard
                title="Overtime Approval Rate"
                value={`${analyticsSummary.overtimeApprovalRate}%`}
                trend={{
                  value: analyticsSummary.overtimeApprovalRateTrend,
                  label: "since last month",
                  isPositive: analyticsSummary.overtimeApprovalRateTrend > 0
                }}
                icon="approval"
              />
              <StatMetricCard
                title="Approved Requests This Month"
                value={`${analyticsSummary.approvedRequestsThisMonth}%`}
                trend={{
                  value: 0,
                  label: "this month",
                  isPositive: true
                }}
                icon="check"
              />
              <StatMetricCard
                title="Employees > 104 Hrs OT"
                value={analyticsSummary.employeesExceeding104Hours}
                trend={{
                  value: 0,
                  label: "this month",
                  isPositive: false
                }}
                icon="alert"
              />
            </div>
            
            {/* New Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <ApprovalStatusBarChart 
                requests={overtimeRequests} 
                title="Approval Status" 
                description="Approved vs rejected requests per day"
              />
              <MonthlyOvertimeBarChart 
                requests={overtimeRequests} 
                title="Monthly Overtime" 
                description="Approved overtime hours per month"
              />
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <DepartmentTrendlineChart 
                requests={overtimeRequests} 
                title="Department Trends" 
                description="Overtime hours by department"
              />
              <DepartmentComparisonChart 
                data={departmentComparison} 
                title="Department Comparison" 
                description="Overtime hours by department"
              />
            </div>
          </div>
        </TabsContent>
        
        {/* Trends tab removed as requested */}
        
        {/* Reports Tab Content */}
        <TabsContent value="reports">
          <div className="space-y-6">
            <h2 className="text-xl font-semibold mb-4">Reports Dashboard</h2>
            <p className="text-muted-foreground mb-6">
              Generate, view and export overtime reports across departments and time periods
            </p>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="border rounded-lg p-5 hover:bg-accent transition-colors cursor-pointer">
                <h3 className="font-medium mb-2">Daily Overtime Summary</h3>
                <p className="text-sm text-muted-foreground">View daily overtime distribution by employee and department</p>
              </div>
              <div className="border rounded-lg p-5 hover:bg-accent transition-colors cursor-pointer">
                <h3 className="font-medium mb-2">Department Analysis</h3>
                <p className="text-sm text-muted-foreground">Compare overtime usage across departments</p>
              </div>
              <div className="border rounded-lg p-5 hover:bg-accent transition-colors cursor-pointer">
                <h3 className="font-medium mb-2">Monthly Reports</h3>
                <p className="text-sm text-muted-foreground">Download monthly overtime summaries and trends</p>
              </div>
            </div>
          </div>
        </TabsContent>
        
        {/* Employee Overtime Tab Content */}
        <TabsContent value="employee_overtime">
          <EmployeeOvertimeAnalytics />
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default EnhancedAnalyticsContainer

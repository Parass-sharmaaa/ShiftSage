import React, { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import DepartmentComparisonChart from './DepartmentComparisonChart'
import MonthlyOvertimeBarChart from './MonthlyOvertimeBarChart'
import ApprovalStatusBarChart from "./ApprovalStatusBarChart"
import DepartmentTrendlineChart from "./DepartmentTrendlineChart"
import EmployeeOvertimeAnalytics from "./EmployeeOvertimeAnalytics"
import StatMetricCard from './StatMetricCard'
import { CardSkeleton } from "@/components/ui/skeleton-list"
import { 
  useAnalyticsSummary, 
  useDepartmentComparison, 
  useMonthlyOvertimeData,
  useApprovalStatusData,
  useAnalyticsData
} from "@/hooks/useAnalyticsQueryHooks"
import { OvertimeRequest, DepartmentComparison } from "@/types"

const EnhancedAnalyticsContainer = () => {
  const [dateRange, setDateRange] = useState<{ start: string; end: string } | undefined>(undefined);
  const currentYear = new Date().getFullYear();
  
  // Use React Query hooks for data fetching with automatic caching and loading states
  const { data: analyticsSummary, isLoading: isSummaryLoading } = useAnalyticsSummary(dateRange);
  const { data: departmentComparison, isLoading: isDeptComparisonLoading } = useDepartmentComparison(dateRange);
  const { data: monthlyData, isLoading: isMonthlyDataLoading } = useMonthlyOvertimeData(currentYear);
  const { data: approvalStatusData, isLoading: isApprovalDataLoading } = useApprovalStatusData(dateRange);
  const { overtimeRequests, employees, isLoading: isRequestsLoading } = useAnalyticsData(dateRange);
  
  const isLoading = isSummaryLoading || isDeptComparisonLoading || isMonthlyDataLoading || isApprovalDataLoading || isRequestsLoading;
  
  // Use a more visually stable loading state with skeleton UI
  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <CardSkeleton key={i} className="h-32" />
          ))}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {[1, 2].map((i) => (
            <CardSkeleton key={i} className="h-96" />
          ))}
        </div>
      </div>
    )
  }
  
  // Prepare data for charts by adding missing fields if needed
  const preparedRequests: OvertimeRequest[] = overtimeRequests ? overtimeRequests.map(req => {
    // Find the employee to get department info
    const employee = employees?.find(emp => emp.id === req.employeeId || emp.id === req.employee_id);
    
    return {
      ...req,
      // Add required fields that might be missing
      department: employee?.department || 'Unknown',
      date: req.submittedAt || req.submitted_at || new Date().toISOString()
    } as OvertimeRequest;
  }) : [];
  
  return (
    <div className="space-y-6">
      {/* Main Tabs - Using Shadcn UI Tabs component */}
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
                title="Avg. Hours Per Request"
                value={analyticsSummary?.avgHoursPerRequest?.toFixed(1) || '0'}
                trend={{
                  value: 0, // We don't have trend data in the new implementation yet
                  label: "from last month",
                  isPositive: true
                }}
                icon="hours"
              />
              <StatMetricCard
                title="Overtime Approval Rate"
                value={`${(analyticsSummary?.approvalRate || 0).toFixed(1)}%`}
                trend={{
                  value: 0, // We don't have trend data in the new implementation yet
                  label: "since last month",
                  isPositive: true
                }}
                icon="approval"
              />
              <StatMetricCard
                title="Approved Requests"
                value={analyticsSummary?.approvedRequests || 0}
                trend={{
                  value: 0,
                  label: "this month",
                  isPositive: true
                }}
                icon="check"
              />
              <StatMetricCard
                title="Total Overtime Hours"
                value={analyticsSummary?.totalHours || 0}
                trend={{
                  value: 0,
                  label: "this month",
                  isPositive: false
                }}
                icon="alert"
              />
            </div>
            
            {/* Department Comparison */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-6">
                <h3 className="text-lg font-medium mb-2">Department Comparison</h3>
                <p className="text-sm text-muted-foreground mb-4">Overtime hours by department</p>
                <DepartmentComparisonChart 
                  data={(departmentComparison || []).map(dept => ({
                    ...dept,
                    department: dept.department || 'Unknown',
                    hours: dept.hours || 0,
                    perEmployee: dept.perEmployee || 0 // Ensure perEmployee exists
                  }))} 
                />
              </div>
              <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-6">
                <h3 className="text-lg font-medium mb-2">Monthly Overtime</h3>
                <p className="text-sm text-muted-foreground mb-4">Hours per month</p>
                <MonthlyOvertimeBarChart requests={monthlyData || []} />
              </div>
            </div>

            {/* Approval Status & Trends */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-6">
                <h3 className="text-lg font-medium mb-2">Approval Status</h3>
                <p className="text-sm text-muted-foreground mb-4">Request status distribution</p>
                {/* Create dummy OvertimeRequest objects with the required fields */}
                <ApprovalStatusBarChart 
                  requests={Array.isArray(approvalStatusData) ? 
                    approvalStatusData.map(item => ({
                      id: `status-${item.status}-${item.count}`,
                      employee_id: 'sample-employee',
                      employee_name: 'Sample Employee',
                      department: 'Sample Department',
                      date: new Date().toISOString(),
                      hours: item.count,
                      start_time: null,
                      end_time: null,
                      justification: '',
                      status: item.status.toLowerCase(),
                      submitted_at: new Date().toISOString(),
                      updated_at: null,
                      approver_id: null,
                      approver_name: null,
                      approver_comment: null,
                      vp_approval_required: false
                    })) : []
                  } 
                />
              </div>
              <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-6">
                <h3 className="text-lg font-medium mb-2">Department Trends</h3>
                <p className="text-sm text-muted-foreground mb-4">Overtime trends by department</p>
                <DepartmentTrendlineChart 
                  requests={(departmentComparison || []).map(dept => ({
                    id: `dept-${dept.department}-${dept.hours}`,
                    employee_id: 'sample-employee',
                    employee_name: 'Sample Employee',
                    department: dept.department || 'Unknown',
                    date: new Date().toISOString(),
                    hours: dept.hours || 0,
                    start_time: null,
                    end_time: null,
                    justification: '',
                    status: 'approved',
                    submitted_at: new Date().toISOString(),
                    updated_at: null,
                    approver_id: null,
                    approver_name: null,
                    approver_comment: null,
                    vp_approval_required: false
                  }))}
                />
              </div>
            </div>
          </div>
        </TabsContent>
        
        {/* Reports Tab Content */}
        <TabsContent value="reports" className="space-y-6">
          <div className="space-y-6">
            <h2 className="text-xl font-semibold">Overtime Reports</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-6">
                <h3 className="text-lg font-medium mb-2">Approval Status</h3>
                <p className="text-sm text-muted-foreground mb-4">Request status distribution</p>
                {/* Create dummy OvertimeRequest objects with the required fields */}
                <ApprovalStatusBarChart 
                  requests={Array.isArray(approvalStatusData) ? 
                    approvalStatusData.map(item => ({
                      id: `status-${item.status}-${item.count}`,
                      employee_id: 'sample-employee',
                      employee_name: 'Sample Employee',
                      department: 'Sample Department',
                      date: new Date().toISOString(),
                      hours: item.count,
                      start_time: null,
                      end_time: null,
                      justification: '',
                      status: item.status.toLowerCase(),
                      submitted_at: new Date().toISOString(),
                      updated_at: null,
                      approver_id: null,
                      approver_name: null,
                      approver_comment: null,
                      vp_approval_required: false
                    })) : []
                  } 
                />
              </div>
              <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-6">
                <h3 className="text-lg font-medium mb-2">Department Trends</h3>
                <p className="text-sm text-muted-foreground mb-4">Overtime trends by department</p>
                <DepartmentTrendlineChart 
                  requests={(departmentComparison || []).map(dept => ({
                    id: `dept-${dept.department}-${dept.hours}`,
                    employee_id: 'sample-employee',
                    employee_name: 'Sample Employee',
                    department: dept.department || 'Unknown',
                    date: new Date().toISOString(),
                    hours: dept.hours || 0,
                    start_time: null,
                    end_time: null,
                    justification: '',
                    status: 'approved',
                    submitted_at: new Date().toISOString(),
                    updated_at: null,
                    approver_id: null,
                    approver_name: null,
                    approver_comment: null,
                    vp_approval_required: false
                  }))}
                />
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

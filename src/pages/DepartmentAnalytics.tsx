import { useState } from "react"
import { useAuth } from "@/contexts/auth"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import ErrorDisplay from "@/components/analytics/ErrorDisplay"
import RequestStatusChart from "@/components/analytics/RequestStatusChart"
import DepartmentEmployeesTab from "@/components/analytics/DepartmentEmployeesTab"
import DepartmentTrendsTab from "@/components/analytics/DepartmentTrendsTab"
import DepartmentOverviewTab from "@/components/analytics/DepartmentOverviewTab"
import { useDepartmentData, useDepartmentOvertimeTrend, useDepartmentEmployeeAnalysis } from "@/hooks/useDepartmentQueryHooks"
import { CardSkeleton } from "@/components/ui/skeleton-list"

const DepartmentAnalytics = () => {
  const { user } = useAuth()
  const [activeTab, setActiveTab] = useState("overview")
  const [dateRange, setDateRange] = useState<{ start: string; end: string } | undefined>(undefined)
  
  // Use React Query hooks for efficient, cache-aware data fetching
  const { data: departmentData, isLoading: isDepartmentLoading, error: departmentError } = useDepartmentData(dateRange)
  const { data: overtimeTrend, isLoading: isTrendLoading } = useDepartmentOvertimeTrend(dateRange)
  const { data: employeeAnalysis, isLoading: isEmployeeAnalysisLoading } = useDepartmentEmployeeAnalysis(dateRange)
  
  const isLoading = isDepartmentLoading || isTrendLoading || isEmployeeAnalysisLoading
  
  if (!user) return null
  
  if (departmentError) {
    return <ErrorDisplay message={departmentError.toString()} />
  }
  
  // Use skeleton UI during loading for better UX
  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-1/3 bg-muted rounded"></div>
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
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Department Analytics</h1>
        <p className="text-muted-foreground">
          Overview of overtime metrics for {user.department}
        </p>
      </div>
      
      <Tabs defaultValue="overview" value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="employees">Employee Analysis</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-6">
          <DepartmentOverviewTab departmentRequests={departmentData?.departmentRequests || []} />
          <RequestStatusChart statusData={departmentData?.statusData || []} isLoading={isLoading} />
        </TabsContent>
        
        <TabsContent value="employees" className="space-y-6">
          <DepartmentEmployeesTab 
            departmentRequests={departmentData?.departmentRequests || []} 
            chartsReady={!isLoading} 
          />
        </TabsContent>
        
        <TabsContent value="trends" className="space-y-6">
          <DepartmentTrendsTab 
            overtimeTrend={Array.isArray(overtimeTrend) ? overtimeTrend : []} 
            chartsReady={!isLoading} 
          />
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default DepartmentAnalytics

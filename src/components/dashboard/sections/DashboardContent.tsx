
import { Tabs, TabsContent } from "@/components/ui/tabs"
import DashboardTabs from "@/components/dashboard/DashboardTabs"
import EmployeeView from "@/components/dashboard/sections/EmployeeView"
import DashboardOverview from "@/components/dashboard/sections/DashboardOverview"
import DashboardAnalytics from "@/components/dashboard/sections/DashboardAnalytics"
import DashboardReports from "@/components/dashboard/sections/DashboardReports"
import { useState } from "react"
import { User, DashboardStats, OvertimeByDepartment, OvertimeTrend, OvertimeRequest, ProductivityMetric, DepartmentComparison, ShiftOvertimeTrend, ResidencyData } from "@/types"
import { UserRole } from "@/types/enums"

interface DashboardContentProps {
  user: User
  loading: boolean
  stats: DashboardStats
  departmentData: OvertimeByDepartment[]
  trendData: OvertimeTrend[]
  pendingRequests: OvertimeRequest[]
  userRequests: OvertimeRequest[]
  recentRequests: OvertimeRequest[]
  productivityMetrics: ProductivityMetric[]
  departmentComparison: DepartmentComparison[]
  shiftOvertimeTrends: ShiftOvertimeTrend[]
  residencyData: ResidencyData[]
}

const DashboardContent = ({
  user,
  loading,
  stats,
  departmentData,
  trendData,
  pendingRequests,
  userRequests,
  recentRequests,
  productivityMetrics,
  departmentComparison,
  shiftOvertimeTrends,
  residencyData
}: DashboardContentProps) => {
  const isEmployee = user.role === UserRole.EMPLOYEE
  
  // Define available tabs
  const dashboardTabs = [
    { id: "overview", label: "Overview" },
    { id: "analytics", label: "Analytics" },
    { id: "reports", label: "Reports" }
  ]
  
  // Add state to track the active tab
  const [activeTab, setActiveTab] = useState("overview")
  
  // Handle tab change
  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId)
  }
  
  return (
    <Tabs value={activeTab} onValueChange={setActiveTab}>
      <DashboardTabs 
        tabs={dashboardTabs}
        activeTab={activeTab}
        onChange={handleTabChange}
      />
      
      <TabsContent value="overview" className="space-y-6">
        {isEmployee ? (
          <EmployeeView 
            loading={loading}
            stats={stats}
            trendData={trendData}
            userRequests={userRequests}
            recentRequests={recentRequests}
          />
        ) : (
          <DashboardOverview 
            user={user}
            loading={loading}
            stats={stats}
            departmentData={departmentData}
            trendData={trendData}
            pendingRequests={pendingRequests}
            userRequests={userRequests}
            recentRequests={recentRequests}
          />
        )}
      </TabsContent>
      
      <TabsContent value="analytics" className="space-y-6">
        <DashboardAnalytics 
          loading={loading}
          departmentComparison={departmentComparison}
          shiftOvertimeTrends={shiftOvertimeTrends}
          residencyData={residencyData}
          productivityMetrics={productivityMetrics}
        />
      </TabsContent>
      
      <TabsContent value="reports" className="space-y-6">
        <DashboardReports />
      </TabsContent>
    </Tabs>
  )
}

export default DashboardContent
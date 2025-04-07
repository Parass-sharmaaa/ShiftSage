
import { Tabs, TabsContent } from "@/components/ui/tabs"
import DashboardTabs from "@/components/dashboard/DashboardTabs"
import EmployeeView from "./EmployeeView"
import ManagerView from "./ManagerView"
import DashboardOverview from "./DashboardOverview"
import DashboardAnalytics from "./DashboardAnalytics"
import DashboardReports from "./DashboardReports"
import { User, DashboardStats, OvertimeByDepartment, OvertimeTrend, OvertimeRequest } from "@/types"
import { useState } from "react"

interface DashboardContentProps {
  user: User
  loading: boolean
  stats: DashboardStats
  departmentData: OvertimeByDepartment[]
  trendData: OvertimeTrend[]
  pendingRequests: OvertimeRequest[]
  userRequests: OvertimeRequest[]
  recentRequests: OvertimeRequest[]
  productivityMetrics: any[]
  departmentComparison: any[]
  shiftOvertimeTrends: any[]
  residencyData: any[]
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
  const isManager = user.role === 'plant_manager' || user.role === 'department_head'
  const isEmployee = user.role === 'employee'
  const [activeTab, setActiveTab] = useState("overview")
  
  const dashboardTabs = [
    { id: "overview", label: "Overview" },
    { id: "analytics", label: "Analytics" },
    { id: "reports", label: "Reports" }
  ]

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId)
  }
  
  return (
    <Tabs defaultValue="overview" onValueChange={setActiveTab}>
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
            departmentData={departmentData}
            trendData={trendData}
            userRequests={userRequests}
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

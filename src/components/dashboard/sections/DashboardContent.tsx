
import { User } from "@/types"
import DepartmentOverview from "@/components/dashboard/DepartmentOverview"
import RecentActivity from "@/components/dashboard/RecentActivity"
import OvertimeStatistics from "@/components/dashboard/OvertimeStatistics"
import PendingApprovalsList from "@/components/dashboard/PendingApprovalsList"
import ManagerView from "./ManagerView"
import EmployeeView from "./EmployeeView"
import { OvertimeByDepartment, OvertimeTrend, OvertimeRequest } from "@/types"

interface DashboardContentProps {
  user: User
  loading: boolean
  departmentData: OvertimeByDepartment[]
  trendData: OvertimeTrend[]
  pendingRequests: OvertimeRequest[]
  userRequests: OvertimeRequest[]
  recentRequests: OvertimeRequest[]
}

const DashboardContent = ({
  user,
  loading,
  departmentData,
  trendData,
  pendingRequests,
  userRequests,
  recentRequests
}: DashboardContentProps) => {
  // Updated role check to use valid roles
  const isManager = user.role === 'plant_manager' || user.role === 'super_admin'
  
  return (
    <>
      {/* Main Content - Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column */}
        <DepartmentOverview data={departmentData} isLoading={loading} />
        
        {/* Right Column - Conditional based on role */}
        {isManager ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Pending Approvals</h2>
              <div>
                {/* This div is intentionally left empty to maintain the layout */}
              </div>
            </div>
            <p className="text-sm text-muted-foreground">Overtime requests awaiting your approval</p>
            <PendingApprovalsList requests={pendingRequests} loading={loading} />
          </div>
        ) : (
          <OvertimeStatistics data={trendData} isLoading={loading} />
        )}
      </div>
      
      {/* Bottom Section - Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentActivity requests={recentRequests} />
        {isManager ? (
          <OvertimeStatistics data={trendData} isLoading={loading} />
        ) : (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">My Requests</h2>
              <div>
                {/* This div is intentionally left empty to maintain the layout */}
              </div>
            </div>
            <PendingApprovalsList requests={userRequests.filter(req => req.status === 'pending')} loading={loading} />
          </div>
        )}
      </div>
    </>
  );
};

export default DashboardContent;

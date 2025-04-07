
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import OvertimeStatistics from "@/components/dashboard/OvertimeStatistics"
import PendingApprovalsList from "@/components/dashboard/PendingApprovalsList"
import RecentActivity from "@/components/dashboard/RecentActivity"
import { OvertimeRequest, OvertimeTrend, DashboardStats, OvertimeByDepartment } from "@/types"

interface EmployeeViewProps {
  loading: boolean
  userRequests: OvertimeRequest[]
  trendData: OvertimeTrend[]
  recentRequests: OvertimeRequest[]
  stats: DashboardStats
  departmentData: OvertimeByDepartment[]
}

const EmployeeView = ({ 
  loading, 
  userRequests, 
  trendData,
  recentRequests,
  stats,
  departmentData
}: EmployeeViewProps) => {
  const navigate = useNavigate();
  
  return (
    <>
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg shadow-md p-4 text-white">
          <h3 className="font-medium text-sm opacity-80">Total Requests</h3>
          <p className="text-2xl font-bold">{stats.totalRequests}</p>
        </div>
        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg shadow-md p-4 text-white">
          <h3 className="font-medium text-sm opacity-80">Approved Hours</h3>
          <p className="text-2xl font-bold">{stats.approvedHours}</p>
        </div>
        <div className="bg-gradient-to-r from-amber-500 to-amber-600 rounded-lg shadow-md p-4 text-white">
          <h3 className="font-medium text-sm opacity-80">Pending Requests</h3>
          <p className="text-2xl font-bold">{stats.pendingRequests}</p>
        </div>
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg shadow-md p-4 text-white">
          <h3 className="font-medium text-sm opacity-80">Total Hours</h3>
          <p className="text-2xl font-bold">{stats.totalHours}</p>
        </div>
      </div>

      {/* Main Content - Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <OvertimeStatistics data={trendData} isLoading={loading} />
        
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">My Requests</h2>
            <Button 
              onClick={() => navigate("/submit-request")}
            >
              New Request
            </Button>
          </div>
          <PendingApprovalsList requests={userRequests.filter(req => req.status === 'pending')} loading={loading} />
        </div>
      </div>

      {/* Activity Section */}
      <div className="grid grid-cols-1 lg:grid-cols-1 gap-6">
        <RecentActivity requests={recentRequests} />
      </div>
    </>
  );
};

export default EmployeeView;

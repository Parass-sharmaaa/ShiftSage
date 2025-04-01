
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import OvertimeStatistics from "@/components/dashboard/OvertimeStatistics"
import PendingApprovalsList from "@/components/dashboard/PendingApprovalsList"
import { OvertimeRequest, OvertimeTrend } from "@/types"

interface EmployeeViewProps {
  loading: boolean
  userRequests: OvertimeRequest[]
  trendData: OvertimeTrend[]
}

const EmployeeView = ({ loading, userRequests, trendData }: EmployeeViewProps) => {
  const navigate = useNavigate();
  
  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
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
    </>
  );
};

export default EmployeeView;

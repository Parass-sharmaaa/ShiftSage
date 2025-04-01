
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import PendingApprovalsList from "@/components/dashboard/PendingApprovalsList"
import OvertimeStatistics from "@/components/dashboard/OvertimeStatistics"
import { OvertimeRequest, OvertimeTrend } from "@/types"

interface ManagerViewProps {
  loading: boolean
  pendingRequests: OvertimeRequest[]
  trendData: OvertimeTrend[]
}

const ManagerView = ({ loading, pendingRequests, trendData }: ManagerViewProps) => {
  const navigate = useNavigate();
  
  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Pending Approvals</h2>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => navigate("/pending-requests")}
            >
              View all
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">Overtime requests awaiting your approval</p>
          <PendingApprovalsList requests={pendingRequests} loading={loading} />
        </div>
        
        <OvertimeStatistics data={trendData} isLoading={loading} />
      </div>
    </>
  );
};

export default ManagerView;

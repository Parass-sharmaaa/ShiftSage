
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import PendingApprovalsList from "@/components/dashboard/PendingApprovalsList"
import OvertimeStatistics from "@/components/dashboard/OvertimeStatistics"
import { OvertimeRequest, OvertimeTrend } from "@/types"
import { useAuth } from "@/contexts/AuthContext"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { ShieldAlert } from "lucide-react"

interface ManagerViewProps {
  loading: boolean
  pendingRequests: OvertimeRequest[]
  trendData: OvertimeTrend[]
}

const ManagerView = ({ loading, pendingRequests, trendData }: ManagerViewProps) => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const vpRequests = pendingRequests.filter(
    req => req.vp_approval_required || req.status === 'pending_vp_approval'
  );
  
  const showVpAlert = user?.role === 'super_admin' && vpRequests.length > 0;
  
  return (
    <>
      {showVpAlert && (
        <Alert className="mb-6 bg-amber-50 border-amber-300">
          <ShieldAlert className="h-4 w-4 text-amber-800" />
          <AlertTitle className="text-amber-800">Attention Required</AlertTitle>
          <AlertDescription className="text-amber-700">
            {vpRequests.length} overtime {vpRequests.length === 1 ? 'request' : 'requests'} require your approval 
            as they exceed the 104-hour monthly limit.
            <Button 
              variant="outline" 
              size="sm" 
              className="mt-2 bg-amber-100 border-amber-400 hover:bg-amber-200"
              onClick={() => navigate("/pending-requests")}
            >
              Review Requests
            </Button>
          </AlertDescription>
        </Alert>
      )}
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">
              {user?.role === 'super_admin' 
                ? "Pending Super Admin Approvals" 
                : "Pending Approvals"}
            </h2>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => navigate("/pending-requests")}
            >
              View all
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            {user?.role === 'super_admin' 
              ? "Overtime requests exceeding 104 hours requiring your approval" 
              : "Overtime requests awaiting your approval"}
          </p>
          <PendingApprovalsList requests={pendingRequests} loading={loading} />
        </div>
        
        <OvertimeStatistics data={trendData} isLoading={loading} />
      </div>
    </>
  );
};

export default ManagerView;

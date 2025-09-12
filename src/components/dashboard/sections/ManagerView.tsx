import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import PendingApprovalsList from "@/components/dashboard/PendingApprovalsList"
import OvertimeStatistics from "@/components/dashboard/OvertimeStatistics"
import { OvertimeRequest, OvertimeTrend } from "@/types"
import { useAuth } from "@/contexts/auth"
import { UserRole, OvertimeStatus } from "@/types/enums"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { ShieldAlert } from "lucide-react"
import { useEffect, useState } from "react"
import { supabase } from "@/integrations/supabase/client"
import { getStatusColor } from "@/utils/statusUtils"


interface ManagerViewProps {
  loading: boolean
  pendingRequests: OvertimeRequest[]
  trendData: OvertimeTrend[]
}

const ManagerView = ({ loading, pendingRequests, trendData }: ManagerViewProps) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [maxOvertimeHours, setMaxOvertimeHours] = useState<number>(104);
  
  useEffect(() => {
    // Fetch company settings for max overtime hours
    const fetchCompanySettings = async () => {
      try {
        const { data, error } = await supabase
          .from('companies')
          .select('max_overtime_hours')
          .limit(1);
        
        if (error) {
          return;
        }
        
        if (data && data.length > 0 && data[0] && 'max_overtime_hours' in data[0]) {
          const maxHoursData = data[0] as { max_overtime_hours: number };
          setMaxOvertimeHours(maxHoursData.max_overtime_hours);
        }
      } catch {
        // Error handled silently
      }
    };
    
    fetchCompanySettings();
  }, []);

  const vpRequests = pendingRequests.filter(
    req => req.vp_approval_required || req.status === OvertimeStatus.PENDING_VP_APPROVAL
  );
  
  const showVpAlert = user?.role === UserRole.SUPER_ADMIN && vpRequests.length > 0;
  
  return (
    <>
      {showVpAlert && (
        <Alert className="mb-6 bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800">
          <ShieldAlert className="h-4 w-4 text-amber-800 dark:text-amber-400" />
          <AlertTitle className="text-amber-800 dark:text-amber-400">Attention Required</AlertTitle>
          <AlertDescription className="text-amber-700 dark:text-amber-300">
            {vpRequests.length} overtime {vpRequests.length === 1 ? 'request' : 'requests'} require your approval 
            as they exceed the {maxOvertimeHours}-hour monthly limit.
            <Button 
              variant="outline" 
              size="sm" 
              className={`mt-2 ${getStatusColor('warning', 'light')} hover:bg-amber-200 dark:hover:bg-amber-800/70`}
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
              {user?.role === UserRole.SUPER_ADMIN 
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
            {user?.role === UserRole.SUPER_ADMIN 
              ? `Overtime requests exceeding ${maxOvertimeHours} hours requiring your approval` 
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
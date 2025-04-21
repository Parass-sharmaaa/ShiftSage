import { useState } from "react";
import { useOvertime } from "@/contexts/overtime/useOvertime";
import { Button } from "@/components/ui/button";
import RequestTable from "@/components/dashboard/RequestTable";
import { RefreshCw, AlertTriangle, InfoIcon } from "lucide-react";
import { useAuth } from "@/contexts/auth";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";

const PendingRequests = () => {
  const [refreshing, setRefreshing] = useState(false);
  const { overtimeRequests, refreshRequests, loading } = useOvertime();
  const { user } = useAuth();
  
  const allRequests = overtimeRequests || [];
  let filteredRequests: typeof allRequests = [];

  if (user?.role === 'plant_manager') {
    filteredRequests = allRequests.filter(
      req => req.created_by_role?.toLowerCase() === 'department_head' && req.status === 'pending'
    );
  } else if (user?.role === 'super_admin') {
    filteredRequests = allRequests.filter(
      req =>
        ((req.created_by_role?.toLowerCase() === 'plant_head' || req.created_by_role?.toLowerCase() === 'plant_manager') && req.status === 'pending') ||
        (req.created_by_role?.toLowerCase() === 'department_head' && req.status === 'pending_vp_approval')
    );
  }
  
  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshRequests();
    setRefreshing(false);
  };
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Pending Approvals</h1>
          <p className="text-muted-foreground">
            Review and process overtime requests awaiting your approval
          </p>
        </div>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={handleRefresh}
          disabled={refreshing}
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>
      
      {user?.role === 'plant_manager' && (
        <Alert variant="default" className="bg-blue-50 border-blue-200">
          <InfoIcon className="h-4 w-4 text-blue-600" />
          <AlertTitle>Overtime Approval Thresholds</AlertTitle>
          <AlertDescription className="text-sm mt-1">
            Requests that exceed the company's monthly overtime threshold will be automatically routed to 
            VP/Super Admin for approval and won't appear in your pending list. VP approval is required when an 
            employee's total monthly overtime hours exceed the company limit.
          </AlertDescription>
        </Alert>
      )}
      
      {user?.role === 'super_admin' && (
        <Alert variant="default" className="bg-amber-50 border-amber-200">
          <AlertTriangle className="h-4 w-4 text-amber-600" />
          <AlertTitle>VP Approval Required</AlertTitle>
          <AlertDescription className="text-sm mt-1">
            The requests below require your approval because they exceed the company's monthly overtime threshold.
            Plant managers don't have authority to approve requests that exceed the threshold.
          </AlertDescription>
        </Alert>
      )}
      
      {(user?.role === 'plant_manager' || user?.role === 'super_admin') ? (
        <RequestTable 
          requests={filteredRequests} 
          title="Pending Overtime Requests" 
          showActions={true} 
          isLoading={loading} 
        />
      ) : (
        <Alert variant="destructive" className="bg-red-50 border-red-200">
          <AlertTitle>Access Denied</AlertTitle>
          <AlertDescription className="text-sm mt-1">
            You do not have permission to view this page.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
};

export default PendingRequests;

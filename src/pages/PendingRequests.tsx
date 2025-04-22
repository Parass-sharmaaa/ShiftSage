import { useState, useEffect } from "react";
import { useOvertime } from "@/contexts/overtime/useOvertime";
import RequestTable from "@/components/dashboard/RequestTable";
import { AlertTriangle, InfoIcon, RefreshCw } from "lucide-react";
import { useAuth } from "@/contexts/auth";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { logger } from "@/utils/logger";
import { toast } from "sonner";

const PendingRequests = () => {
  const { overtimeRequests, refreshRequests } = useOvertime();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isManualRefreshing, setIsManualRefreshing] = useState(false);
  
  // Use a simple effect to load data once when the component mounts
  // or when the user changes
  useEffect(() => {
    const loadData = async () => {
      if (!user) return;
      
      setIsLoading(true);
      try {
        logger.log('Loading pending requests on mount');
        await refreshRequests();
      } catch (error) {
        logger.error('Error loading pending requests:', error);
        toast.error('Failed to load pending requests');
      } finally {
        setIsLoading(false);
      }
    };
    
    loadData();
  }, [user, refreshRequests]);

  
  // Handle manual refresh with visual feedback
  const handleManualRefresh = async () => {
    setIsManualRefreshing(true);
    try {
      logger.log('Manually refreshing pending requests');
      await refreshRequests();
    } catch (error) {
      logger.error('Error manually refreshing:', error);
      toast.error('Failed to refresh. Please try again.');
    } finally {
      setIsManualRefreshing(false);
    }
  };
  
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
          onClick={handleManualRefresh}
          variant="outline"
          size="sm"
          className="flex items-center gap-2"
          disabled={isLoading || isManualRefreshing}
        >
          <RefreshCw className={`h-4 w-4 ${isManualRefreshing ? 'animate-spin' : ''}`} />
          {isManualRefreshing ? 'Refreshing...' : 'Refresh'}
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
          <AlertTitle>VP approval required - monthly overtime threshold breached</AlertTitle>
        </Alert>
      )}
      
      {(user?.role === 'plant_manager' || user?.role === 'super_admin') ? (
        <RequestTable 
          requests={filteredRequests} 
          title="Pending Overtime Requests" 
          showActions={true} 
          isLoading={isLoading || isManualRefreshing}
          // When an action (approve/reject) happens in the table, we should refresh
          // This ensures the UI stays in sync with the database
          onActionComplete={handleManualRefresh}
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

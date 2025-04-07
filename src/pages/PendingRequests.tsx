
import { useState } from "react";
import { useOvertime } from "@/contexts/overtime";
import { Button } from "@/components/ui/button";
import RequestTable from "@/components/dashboard/RequestTable";
import { RefreshCw } from "lucide-react";

const PendingRequests = () => {
  const [refreshing, setRefreshing] = useState(false);
  const { getPendingRequests, refreshRequests, loading } = useOvertime();
  
  const pendingRequests = getPendingRequests();
  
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
      
      <RequestTable 
        requests={pendingRequests} 
        title="Pending Overtime Requests" 
        showActions={true} 
        isLoading={loading} 
      />
    </div>
  );
};

export default PendingRequests;

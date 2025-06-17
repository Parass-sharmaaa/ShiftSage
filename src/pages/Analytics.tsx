import * as React from 'react'
import { useEffect, useState } from 'react'
import { useOvertime } from "@/contexts/overtime/useOvertime"
import { useAuth } from "@/contexts/auth"

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle, RefreshCw } from "lucide-react"
import EnhancedAnalyticsContainer from "@/components/analytics/EnhancedAnalyticsContainer"
import { Button } from '@/components/ui/button';
import logger from '@/lib/logger';
import { toast } from 'sonner';

const AnalyticsComponent = () => {
  const { user } = useAuth()
  const { 
    refreshRequests,
    loading, 
    error 
  } = useOvertime()
  
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  
  const dataLoadedRef = React.useRef(false)
  
  const loadData = async () => {
    try {
      setIsRefreshing(true);
      logger.debug('Loading analytics data directly without throttling');
      
      await refreshRequests();
      
      toast.success('Analytics data refreshed');
    } catch (err) {
      logger.error("Error loading analytics data:", err);
      toast.error("Failed to load analytics data");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };
  
  const handleRefresh = () => {
    if (isRefreshing) return;
    loadData();
  };
  
  useEffect(() => {
    if (dataLoadedRef.current) return;
    
    setIsLoading(true);
    dataLoadedRef.current = true;
    
    loadData();
    
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  
  if (error) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>
          {error}. Please try refreshing the page.
        </AlertDescription>
      </Alert>
    )
  }
  
  if (isLoading || loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    )
  }
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Overtime Analytics</h1>
          <p className="text-muted-foreground">
            Comprehensive analysis of overtime metrics across the organization
          </p>
          {user?.role === 'super_admin' && (
            <div className="mt-2 text-sm text-muted-foreground">
              {user?.companyName ? 
                `Viewing data for ${user.companyName}` : 
                'No company data available for this user'}
            </div>
          )}
        </div>
        
        <Button 
          variant="outline" 
          onClick={handleRefresh} 
          disabled={isRefreshing}
          className="h-9 px-4"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
          {isRefreshing ? 'Refreshing...' : 'Refresh Data'}
        </Button>
      </div>
      
      <EnhancedAnalyticsContainer />
    </div>
  )
}

const Analytics = React.memo(AnalyticsComponent, () => {
  // Always return true since this component has no props
  return true;
});

export default Analytics;

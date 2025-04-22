import React, { useEffect, useState, useMemo } from 'react'
import { useOvertime } from "@/contexts/overtime/useOvertime"
import { useAuth } from "@/contexts/auth"
import type { ProductivityMetric } from "@/types";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle } from "lucide-react"
import EnhancedAnalyticsContainer from "@/components/analytics/EnhancedAnalyticsContainer"

// Define the component normally first
const AnalyticsComponent = () => {
  const { user } = useAuth()
  const { 
    getProductivityMetrics,
    getAnalyticsSummary,
    getDepartmentComparison,
    getShiftOvertimeTrends,
    getResidencyData,
    getOvertimeTrend,
    refreshRequests,
    loading, 
    error 
  } = useOvertime()
  
  const [chartsReady, setChartsReady] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  
  // Use a ref to track if data has been loaded to prevent multiple loads
  const dataLoadedRef = React.useRef(false)
  
  // Use a strict once-only effect with an empty dependency array
  useEffect(() => {
    // This function is defined inside the effect to avoid dependency issues
    const loadData = async () => {
      // Only run if not already loaded
      if (dataLoadedRef.current) return;
      
      console.log('[Analytics] Loading data once on mount');
      setIsLoading(true);
      
      try {
        // Set the ref immediately to prevent any possibility of duplicate calls
        dataLoadedRef.current = true;
        await refreshRequests();
      } catch (err) {
        console.error("Error refreshing overtime requests:", err);
      } finally {
        setIsLoading(false);
      }
    };
    
    loadData();
    
    // Empty dependency array ensures this only runs once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  
  // Fetch data only once (outside any effects)
  // Type all analytics data for safety
  const rawProductivityMetrics = getProductivityMetrics();
  const productivityMetrics: ProductivityMetric[] = Array.isArray(rawProductivityMetrics) ? rawProductivityMetrics : [];

  // Get data from each method separately instead of relying on AnalyticsSummary type
  const summaryData = getAnalyticsSummary ? getAnalyticsSummary() : {
    totalHours: 0,
    averageHours: 0,
    changePercent: 0
  }

  // Add the missing properties with default values
  const analyticsData = {
    ...(typeof summaryData === 'object' && summaryData !== null ? summaryData : {}),
    avgOvertimeHoursPerEmployee: (summaryData as { averageHours?: number }).averageHours || 0,
    avgOvertimeHoursTrend: 0,
    productivityIndex: 85,
    productivityIndexTrend: 3,
    overtimeApprovalRate: 92,
    overtimeApprovalRateTrend: -1
  }

  // Wrap computed values in useMemo to avoid re-computation on every render
  const departmentComparison = useMemo(() => {
    const rawData = getDepartmentComparison();
    return Array.isArray(rawData) ? rawData : [];
  }, [getDepartmentComparison]);

  const shiftOvertimeTrends = useMemo(() => {
    const rawData = getShiftOvertimeTrends();
    return Array.isArray(rawData) ? rawData : [];
  }, [getShiftOvertimeTrends]);

  const residencyData = useMemo(() => {
    const rawData = getResidencyData();
    return Array.isArray(rawData) ? rawData : [];
  }, [getResidencyData]);

  const overtimeTrendData = useMemo(() => {
    const rawData = getOvertimeTrend();
    return Array.isArray(rawData) ? rawData : [];
  }, [getOvertimeTrend]);

  
  // Debug information - removed from effect to prevent loop
  useEffect(() => {
    // Run this debugging log only once after data is loaded
    if (!isLoading && dataLoadedRef.current) {
      console.log("User in Analytics page:", user)
      console.log("Department comparison data:", departmentComparison)
      console.log("Shift overtime trends:", shiftOvertimeTrends)
      console.log("Residency data:", residencyData)
      console.log("Overtime trend data:", overtimeTrendData)
    }
  }, [user, departmentComparison, shiftOvertimeTrends, residencyData, overtimeTrendData, isLoading])
  
  // Simulate a delay to ensure charts render properly - only once when loading is complete
  useEffect(() => {
    // Only set charts ready when loading is complete and not already set
    if (!loading && !isLoading && !chartsReady) {
      const timer = setTimeout(() => {
        setChartsReady(true);
        console.log('[Analytics] Charts ready set to true');
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [loading, isLoading, chartsReady])
  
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
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Company Analytics</h1>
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
      
      <EnhancedAnalyticsContainer 
        productivityMetrics={productivityMetrics}
        analyticsSummary={analyticsData}
        departmentComparison={departmentComparison}
        shiftOvertimeTrends={shiftOvertimeTrends}
        residencyData={residencyData}
        chartsReady={chartsReady}
      />
    </div>
  )
}

// Then wrap it with React.memo to prevent unnecessary re-renders
const Analytics = React.memo(AnalyticsComponent);

export default Analytics;

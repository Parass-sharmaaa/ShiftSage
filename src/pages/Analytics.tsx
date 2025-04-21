import React, { useEffect, useState, useMemo } from 'react'
import { useOvertime } from "@/contexts/overtime/useOvertime"
import { useAuth } from "@/contexts/auth"
import type { ProductivityMetric } from "@/types";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle } from "lucide-react"
import EnhancedAnalyticsContainer from "@/components/analytics/EnhancedAnalyticsContainer"

const Analytics = () => {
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
  const [dataLoaded, setDataLoaded] = useState(false) // Flag to prevent multiple data loads
  
  useEffect(() => {
    // Only run once when component mounts
    if (!dataLoaded) {
      const loadData = async () => {
        setIsLoading(true)
        try {
          await refreshRequests()
          setDataLoaded(true) // Mark data as loaded to prevent infinite loop
        } catch (err) {
          console.error("Error refreshing overtime requests:", err)
        } finally {
          setIsLoading(false)
        }
      }
      
      loadData()
    }
  }, [refreshRequests, dataLoaded]) // Only depend on these two dependencies
  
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
    if (!isLoading && dataLoaded) {
      console.log("User in Analytics page:", user)
      console.log("Department comparison data:", departmentComparison)
      console.log("Shift overtime trends:", shiftOvertimeTrends)
      console.log("Residency data:", residencyData)
      console.log("Overtime trend data:", overtimeTrendData)
    }
  }, [user, departmentComparison, shiftOvertimeTrends, residencyData, overtimeTrendData, isLoading, dataLoaded])
  
  // Simulate a delay to ensure charts render properly - only once when loading is complete
  useEffect(() => {
    if (!loading && !isLoading && dataLoaded && !chartsReady) {
      const timer = setTimeout(() => {
        setChartsReady(true)
      }, 500)
      return () => clearTimeout(timer)
    }
  }, [loading, isLoading, dataLoaded, chartsReady])
  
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

export default Analytics

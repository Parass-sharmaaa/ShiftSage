
import { useState, useEffect } from "react"
import { useOvertime } from "@/contexts/overtime"
import { useAuth } from "@/contexts/auth"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle } from "lucide-react"
import EnhancedAnalyticsContainer from "@/components/analytics/EnhancedAnalyticsContainer"
import { AnalyticsSummary } from "@/types"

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
  
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true)
      try {
        await refreshRequests()
      } catch (err) {
        console.error("Error refreshing overtime requests:", err)
      } finally {
        setIsLoading(false)
      }
    }
    
    loadData()
  }, [refreshRequests])
  
  const productivityMetrics = getProductivityMetrics()
  const analyticsSummary: AnalyticsSummary = {
    totalHours: 0,
    averageHours: 0,
    changePercent: 0,
    avgOvertimeHoursPerEmployee: 0,
    avgOvertimeHoursTrend: 0,
    productivityIndex: 0,
    productivityIndexTrend: 0,
    overtimeApprovalRate: 0,
    overtimeApprovalRateTrend: 0
  }
  const departmentComparison = getDepartmentComparison()
  const shiftOvertimeTrends = getShiftOvertimeTrends()
  const residencyData = getResidencyData()
  const overtimeTrendData = getOvertimeTrend()
  
  // Debug information
  useEffect(() => {
    console.log("User in Analytics page:", user)
    console.log("Department comparison data:", departmentComparison)
    console.log("Shift overtime trends:", shiftOvertimeTrends)
    console.log("Residency data:", residencyData)
    console.log("Overtime trend data:", overtimeTrendData)
  }, [user, departmentComparison, shiftOvertimeTrends, residencyData, overtimeTrendData])
  
  // Simulate a delay to ensure charts render properly
  useEffect(() => {
    if (!loading && !isLoading) {
      const timer = setTimeout(() => {
        setChartsReady(true)
      }, 500)
      return () => clearTimeout(timer)
    }
  }, [loading, isLoading])
  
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
        overtimeTrendData={overtimeTrendData}
        analyticsSummary={analyticsSummary}
        departmentComparison={departmentComparison}
        shiftOvertimeTrends={shiftOvertimeTrends}
        residencyData={residencyData}
        chartsReady={chartsReady}
      />
    </div>
  )
}

export default Analytics

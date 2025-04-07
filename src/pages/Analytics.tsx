
import { useState, useEffect } from "react"
import { useOvertime } from "@/contexts/overtime"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle } from "lucide-react"
import EnhancedAnalyticsContainer from "@/components/analytics/EnhancedAnalyticsContainer"
import { AnalyticsSummary } from "@/types"

const Analytics = () => {
  const { 
    getProductivityMetrics,
    getAnalyticsSummary,
    getDepartmentComparison,
    getShiftOvertimeTrends,
    getResidencyData,
    getOvertimeTrend,
    loading, 
    error 
  } = useOvertime()
  
  const [chartsReady, setChartsReady] = useState(false)
  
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
  
  // Simulate a delay to ensure charts render properly
  useEffect(() => {
    if (!loading) {
      const timer = setTimeout(() => {
        setChartsReady(true)
      }, 300)
      return () => clearTimeout(timer)
    }
  }, [loading])
  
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
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Company Analytics</h1>
        <p className="text-muted-foreground">
          Comprehensive analysis of overtime metrics across the organization
        </p>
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

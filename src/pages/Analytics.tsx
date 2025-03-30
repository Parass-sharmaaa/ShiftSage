
import { useState, useEffect } from "react"
import { useOvertime } from "@/contexts/OvertimeContext"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle } from "lucide-react"
import TabsContainer from "@/components/analytics/TabsContainer"

const Analytics = () => {
  const { 
    getOvertimeByDepartment, 
    getOvertimeTrend,
    loading, 
    error 
  } = useOvertime()
  const [chartsReady, setChartsReady] = useState(false)
  
  const overtimeByDepartment = getOvertimeByDepartment()
  const overtimeTrend = getOvertimeTrend()
  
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
          Overview of overtime metrics across all departments
        </p>
      </div>
      
      <TabsContainer 
        overtimeByDepartment={overtimeByDepartment}
        overtimeTrend={overtimeTrend}
        chartsReady={chartsReady}
      />
    </div>
  )
}

export default Analytics


import { useEffect, useState } from "react"
import { Card, CardContent, CardTitle } from "@/components/ui/card"
import { useOvertime } from "@/contexts/OvertimeContext"
import { OvertimeRequest } from "@/types"
import { TrendingUp, Calendar } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

interface EmployeeOvertimeHistoryProps {
  employeeId: string
}

export function EmployeeOvertimeHistory({ employeeId }: EmployeeOvertimeHistoryProps) {
  const { overtimeRequests } = useOvertime()
  const [last30DaysHours, setLast30DaysHours] = useState(0)
  const [last90DaysHours, setLast90DaysHours] = useState(0)
  const [trend, setTrend] = useState(0)
  const [recentOvertimeDates, setRecentOvertimeDates] = useState<string[]>([])

  useEffect(() => {
    if (employeeId && overtimeRequests.length > 0) {
      calculateOvertimeStats()
    }
  }, [employeeId, overtimeRequests])

  const calculateOvertimeStats = () => {
    const now = new Date()
    const thirtyDaysAgo = new Date(now)
    thirtyDaysAgo.setDate(now.getDate() - 30)
    
    const ninetyDaysAgo = new Date(now)
    ninetyDaysAgo.setDate(now.getDate() - 90)
    
    const sixtyDaysAgo = new Date(now)
    sixtyDaysAgo.setDate(now.getDate() - 60)

    // Filter for approved overtime requests for this employee
    const employeeRequests = overtimeRequests.filter(
      req => req.employeeId === employeeId && req.status === 'approved'
    )

    // Calculate hours in the last 30 days
    const last30Days = employeeRequests.filter(req => {
      const reqDate = new Date(req.date)
      return reqDate >= thirtyDaysAgo && reqDate <= now
    })
    
    const hours30Days = last30Days.reduce((sum, req) => sum + req.hours, 0)
    setLast30DaysHours(hours30Days)

    // Calculate hours in the last 90 days
    const last90Days = employeeRequests.filter(req => {
      const reqDate = new Date(req.date)
      return reqDate >= ninetyDaysAgo && reqDate <= now
    })
    
    const hours90Days = last90Days.reduce((sum, req) => sum + req.hours, 0)
    setLast90DaysHours(hours90Days)

    // Calculate hours 30-60 days ago for trend
    const previous30Days = employeeRequests.filter(req => {
      const reqDate = new Date(req.date)
      return reqDate >= sixtyDaysAgo && reqDate < thirtyDaysAgo
    })
    
    const hoursPrevious30Days = previous30Days.reduce((sum, req) => sum + req.hours, 0)
    
    // Calculate trend percentage
    if (hoursPrevious30Days > 0) {
      const trendPercentage = Math.round(((hours30Days - hoursPrevious30Days) / hoursPrevious30Days) * 100)
      setTrend(trendPercentage)
    } else {
      setTrend(hours30Days > 0 ? 100 : 0)
    }

    // Get recent overtime dates (for visualization)
    const recentDates = employeeRequests
      .filter(req => {
        const reqDate = new Date(req.date)
        return reqDate >= ninetyDaysAgo && reqDate <= now
      })
      .map(req => req.date)
      .sort((a, b) => new Date(a).getTime() - new Date(b).getTime())

    setRecentOvertimeDates(recentDates)
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Last 30 days overtime card */}
        <Card className="overflow-hidden">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-muted-foreground">Total Overtime (30 days)</p>
                <p className="text-3xl font-bold">{last30DaysHours.toFixed(1)} hrs</p>
              </div>
              <div className={`px-2 py-1 rounded-md text-xs font-medium flex items-center ${trend >= 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                <TrendingUp className={`h-3 w-3 mr-1 ${trend >= 0 ? '' : 'transform rotate-180'}`} />
                {trend >= 0 ? `+${trend}%` : `${trend}%`}
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-4">
              Trending {trend >= 0 ? 'up' : 'down'} compared to previous 30 days
            </p>
          </CardContent>
        </Card>

        {/* Last 90 days overtime card */}
        <Card>
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-muted-foreground">Total Overtime (90 days)</p>
                <p className="text-3xl font-bold">{last90DaysHours.toFixed(1)} hrs</p>
              </div>
              <Calendar className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground mt-4">
              {recentOvertimeDates.length > 0 
                ? `Last overtime: ${formatDistanceToNow(new Date(recentOvertimeDates[recentOvertimeDates.length - 1]), { addSuffix: true })}` 
                : 'No overtime in the last 90 days'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Overtime History Visualization - Simple representation */}
      <Card className="p-4">
        <CardTitle className="text-sm font-medium mb-4">Overtime Days in Last 90 Days</CardTitle>
        <div className="flex flex-wrap gap-1">
          {recentOvertimeDates.map((date, index) => (
            <div 
              key={index}
              className="w-6 h-6 rounded-sm bg-green-600 flex items-center justify-center text-xs text-white"
              title={new Date(date).toLocaleDateString()}
            >
              {new Date(date).getDate()}
            </div>
          ))}
          {recentOvertimeDates.length === 0 && (
            <p className="text-sm text-muted-foreground">No overtime days recorded</p>
          )}
        </div>
      </Card>
    </div>
  )
}

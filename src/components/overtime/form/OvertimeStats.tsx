import { useEffect, useState } from "react"
import { useOvertime } from "@/contexts/overtime/useOvertime"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CalendarClock, TrendingUp } from "lucide-react"
import { cn } from "@/lib/utils"

interface OvertimeStatsProps {
  employeeId: string
}

export function OvertimeStats({ employeeId }: OvertimeStatsProps) {
  const { getEmployeeMonthlyOvertimeHours } = useOvertime()
  const [currentMonthHours, setCurrentMonthHours] = useState(0)
  const [previousMonthHours, setPreviousMonthHours] = useState(0)
  
  useEffect(() => {
    if (employeeId) {
      // Get current month overtime hours
      const now = new Date()
      const currentMonth = now.getMonth()
      const currentYear = now.getFullYear()
      
      // Get previous month overtime hours
      const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1
      const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear
      
      // Fetch current and previous month hours
      const fetchOvertimeHours = async () => {
        const currentHours = await getEmployeeMonthlyOvertimeHours(employeeId, currentMonth, currentYear)
        const prevHours = await getEmployeeMonthlyOvertimeHours(employeeId, prevMonth, prevYear)
        
        setCurrentMonthHours(currentHours)
        setPreviousMonthHours(prevHours)
      }
      
      fetchOvertimeHours()
    }
  }, [employeeId, getEmployeeMonthlyOvertimeHours])
  
  // Calculate trend percentage
  const calculateTrend = () => {
    if (previousMonthHours === 0) return 0
    return Math.round((currentMonthHours - previousMonthHours) / previousMonthHours * 100)
  }
  
  const trend = calculateTrend()
  const isIncreasing = trend > 0
  
  // Determine color based on hours
  const getHoursColorClass = (hours: number): string => {
    if (hours < 50) return "text-green-600 font-bold"
    if (hours < 90) return "text-amber-600 font-bold"
    if (hours < 105) return "text-red-500 font-bold"
    return "text-red-600 font-bold"
  }
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Previous Month Overtime */}
      <Card>
        <CardContent className="p-4 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <CalendarClock className="h-4 w-4" />
              <span>Last Month Overtime</span>
            </p>
            <p className="text-2xl font-semibold">{previousMonthHours.toFixed(1)} hrs</p>
          </div>
        </CardContent>
      </Card>
      
      {/* Current Month Overtime */}
      <Card>
        <CardContent className="p-4 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <CalendarClock className="h-4 w-4" />
              <span>Current Month Overtime</span>
            </p>
            <p className={cn("text-2xl", getHoursColorClass(currentMonthHours))}>
              {currentMonthHours.toFixed(1)} hrs
            </p>
          </div>
          {previousMonthHours > 0 && (
            <Badge variant={isIncreasing ? "destructive" : "outline"} className="h-6">
              <TrendingUp className={`h-3.5 w-3.5 mr-1 ${!isIncreasing ? "rotate-180" : ""}`} />
              {isIncreasing ? `+${trend}%` : `${trend}%`}
            </Badge>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

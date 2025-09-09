import { useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isToday, isSameMonth } from "date-fns"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { OvertimeRequest } from "@/types"
import { OvertimeStatus } from "@/types/enums"
import { cn } from "@/lib/utils"

interface CalendarHeatmapProps {
  data: OvertimeRequest[]
  isLoading: boolean
  selectedEmployee?: string | null
}

const CalendarHeatmap = ({ data, isLoading, selectedEmployee }: CalendarHeatmapProps) => {
  const [currentMonth, setCurrentMonth] = useState(new Date())
  
  const goToPreviousMonth = () => {
    setCurrentMonth(prevMonth => subMonths(prevMonth, 1))
  }
  
  const goToNextMonth = () => {
    setCurrentMonth(prevMonth => addMonths(prevMonth, 1))
  }
  
  // Filter data based on selected employee (if any)
  const filteredData = selectedEmployee 
    ? data.filter(request => request.employeeName === selectedEmployee)
    : data
  
  // Build map of overtime hours by date
  const overtimeByDate = filteredData.reduce((acc, request) => {
    if (request.status === OvertimeStatus.APPROVED) {
      if (acc[request.date]) {
        acc[request.date] += request.hours
      } else {
        acc[request.date] = request.hours
      }
    }
    return acc
  }, {} as Record<string, number>)
  
  // Calculate the max hours for scaling the color intensity
  const maxHours = Math.max(...Object.values(overtimeByDate), 1)
  
  // Get all days in the current month
  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd })
  
  // Get day name headers
  const dayNames = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
  
  // Calculate first day offset for the grid
  const firstDayOfMonth = getDay(monthStart)
  
  // Generate calendar grid
  const generateCalendarGrid = () => {
    const calendarGrid = []
    
    // Add day headers
    calendarGrid.push(
      <div key="header" className="grid grid-cols-7 mb-2">
        {dayNames.map(day => (
          <div key={day} className="text-center text-sm font-medium text-muted-foreground">
            {day}
          </div>
        ))}
      </div>
    )
    
    // Create empty cells for days before the 1st of the month
    const days = []
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(
        <div key={`empty-${i}`} className="h-14 rounded-md p-2 text-center"></div>
      )
    }
    
    // Add actual days of the month
    daysInMonth.forEach(day => {
      const dateString = format(day, 'yyyy-MM-dd')
      const overtimeHours = overtimeByDate[dateString] || 0
      const colorIntensity = overtimeHours > 0 ? Math.min(overtimeHours / maxHours, 1) : 0
      
      days.push(
        <div 
          key={dateString}
          className={cn(
            "h-14 rounded-md p-1 text-center flex flex-col justify-center items-center relative cursor-pointer hover:ring-2 hover:ring-offset-2 hover:ring-offset-background hover:ring-primary transition-all",
            isToday(day) && "border border-primary",
            overtimeHours > 0 ? "text-foreground" : "text-muted-foreground",
            !isSameMonth(day, currentMonth) && "opacity-50"
          )}
          style={{
            backgroundColor: overtimeHours > 0 
              ? `rgba(0, 200, 83, ${0.2 + (colorIntensity * 0.8)})` 
              : undefined
          }}
          title={overtimeHours > 0 ? `${overtimeHours} hours overtime` : undefined}
        >
          <span className="text-sm font-medium">{format(day, 'd')}</span>
          {overtimeHours > 0 && (
            <span className="text-xs font-medium mt-1">
              {overtimeHours}h
            </span>
          )}
        </div>
      )
    })
    
    // Group days into rows
    const rows = []
    for (let i = 0; i < days.length; i += 7) {
      rows.push(
        <div key={`row-${i}`} className="grid grid-cols-7 gap-1">
          {days.slice(i, i + 7)}
        </div>
      )
    }
    
    calendarGrid.push(...rows)
    return calendarGrid
  }
  
  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-xl font-semibold">
              {selectedEmployee ? `${selectedEmployee}'s Overtime` : 'Department Overtime Calendar'}
            </CardTitle>
            <CardDescription>
              {selectedEmployee 
                ? `Calendar showing overtime hours for ${selectedEmployee}`
                : 'Calendar showing overtime hours across the department'}
            </CardDescription>
          </div>
          <div className="flex items-center space-x-2">
            <Button 
              variant="outline" 
              size="icon" 
              onClick={goToPreviousMonth}
              aria-label="Previous month"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <div className="font-medium min-w-28 text-center">
              {format(currentMonth, 'MMMM yyyy')}
            </div>
            <Button 
              variant="outline" 
              size="icon" 
              onClick={goToNextMonth}
              aria-label="Next month"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pb-8">
        <div className="h-[420px] w-full overflow-auto py-2">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <Skeleton className="h-full w-full rounded-md" />
            </div>
          ) : (
            <div className="space-y-2">
              {generateCalendarGrid()}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export default CalendarHeatmap

import { useEffect } from "react"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface TimeSelectionProps {
  date: string
  startTime: string
  endTime: string
  hours: string
  timeOptions: string[]
  onDateChange: (date: string) => void
  onStartTimeChange: (time: string) => void
  onEndTimeChange: (time: string) => void
  onCalculateHours: () => void
}

export function TimeSelection({
  date,
  startTime,
  endTime,
  hours,
  timeOptions,
  onDateChange,
  onStartTimeChange,
  onEndTimeChange,
  onCalculateHours
}: TimeSelectionProps) {
  
  // Calculate hours when start time or end time changes
  useEffect(() => {
    if (startTime && endTime) {
      onCalculateHours()
    }
  }, [startTime, endTime, onCalculateHours])
  
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="date">Date</Label>
        <Input
          id="date"
          type="date"
          value={date}
          onChange={(e) => onDateChange(e.target.value)}
          className="date-input"
          min={(() => {
            const today = new Date();
            const threeDaysAgo = new Date(today);
            threeDaysAgo.setDate(today.getDate() - 3);
            return threeDaysAgo.toISOString().split('T')[0];
          })()}
          required
        />
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="startTime">Start Time</Label>
          <Select 
            value={startTime} 
            onValueChange={onStartTimeChange}
            required
          >
            <SelectTrigger id="startTime">
              <SelectValue placeholder="Select start time" />
            </SelectTrigger>
            <SelectContent>
              {timeOptions.map((time) => (
                <SelectItem key={time} value={time}>
                  {time}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="endTime">End Time</Label>
          <Select 
            value={endTime} 
            onValueChange={onEndTimeChange}
            required
          >
            <SelectTrigger id="endTime">
              <SelectValue placeholder="Select end time" />
            </SelectTrigger>
            <SelectContent>
              {timeOptions.map((time) => (
                <SelectItem key={time} value={time}>
                  {time}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <div className="space-y-2">
        <Label htmlFor="hours">Total Hours</Label>
        <Input
          id="hours"
          type="number"
          value={hours}
          step="0.5"
          min="0.5"
          required
          readOnly
        />
        <p className="text-sm text-muted-foreground">
          Hours are calculated automatically based on start and end time
        </p>
      </div>
    </div>
  )
}


import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { useOvertime } from "@/contexts/OvertimeContext"
import { useAuth } from "@/contexts/AuthContext"
import { generateTimeOptions } from "@/lib/utils"

export function OvertimeForm() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { submitOvertimeRequest } = useOvertime()
  const [isLoading, setIsLoading] = useState(false)
  
  const [date, setDate] = useState("")
  const [startTime, setStartTime] = useState("")
  const [endTime, setEndTime] = useState("")
  const [hours, setHours] = useState("")
  const [justification, setJustification] = useState("")
  
  const timeOptions = generateTimeOptions()
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return
    
    setIsLoading(true)
    
    try {
      const success = await submitOvertimeRequest({
        department: user.department,
        date,
        startTime,
        endTime,
        hours: parseFloat(hours),
        justification
      })
      
      if (success) {
        navigate('/my-requests')
      }
    } finally {
      setIsLoading(false)
    }
  }
  
  const calculateHours = () => {
    if (!startTime || !endTime) return
    
    const start = new Date(`2000-01-01T${startTime}:00`)
    const end = new Date(`2000-01-01T${endTime}:00`)
    
    // If end time is before start time, assume it's the next day
    let diff = end.getTime() - start.getTime()
    if (diff < 0) {
      diff += 24 * 60 * 60 * 1000
    }
    
    // Convert milliseconds to hours and round to nearest 0.5
    const calculatedHours = Math.round((diff / (1000 * 60 * 60)) * 2) / 2
    setHours(calculatedHours.toString())
  }
  
  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Submit Overtime Request</CardTitle>
        <CardDescription>
          Fill out this form to request overtime hours
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              required
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startTime">Start Time</Label>
              <Select 
                value={startTime} 
                onValueChange={(value) => {
                  setStartTime(value)
                  if (endTime) calculateHours()
                }}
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
                onValueChange={(value) => {
                  setEndTime(value)
                  if (startTime) calculateHours()
                }}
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
              onChange={(e) => setHours(e.target.value)}
              step="0.5"
              min="0.5"
              required
              readOnly
            />
            <p className="text-sm text-muted-foreground">
              Hours are calculated automatically based on start and end time
            </p>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="justification">Justification</Label>
            <Textarea
              id="justification"
              value={justification}
              onChange={(e) => setJustification(e.target.value)}
              placeholder="Please provide a reason for this overtime request"
              required
              rows={4}
            />
          </div>
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button variant="outline" type="button" onClick={() => navigate(-1)}>
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? "Submitting..." : "Submit Request"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}

export default OvertimeForm

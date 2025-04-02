
import { useState, useEffect } from "react"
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
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { useOvertime } from "@/contexts/OvertimeContext"
import { useAuth } from "@/contexts/AuthContext"
import { generateTimeOptions } from "@/lib/utils"
import { EmployeeOvertimeHistory } from "./EmployeeOvertimeHistory"
import { TrendingUp } from "lucide-react"

export function OvertimeForm() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { 
    submitOvertimeRequest, 
    getDepartmentEmployees, 
    checkEmployeeOvertimeEligibility,
    submitDepartmentOvertimeRequest
  } = useOvertime()
  const [isLoading, setIsLoading] = useState(false)
  
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("")
  const [selectedEmployeeName, setSelectedEmployeeName] = useState("")
  const [date, setDate] = useState("")
  const [startTime, setStartTime] = useState("")
  const [endTime, setEndTime] = useState("")
  const [hours, setHours] = useState("")
  const [justification, setJustification] = useState("")
  const [departmentEmployees, setDepartmentEmployees] = useState([])
  const [showVpApprovalDialog, setShowVpApprovalDialog] = useState(false)
  const [vpApprovalMessage, setVpApprovalMessage] = useState("")
  
  const timeOptions = generateTimeOptions()
  
  useEffect(() => {
    if (user && user.department) {
      const employees = getDepartmentEmployees(user.department)
      setDepartmentEmployees(employees)
    }
  }, [user])
  
  // Calculate hours when start time or end time changes
  useEffect(() => {
    if (startTime && endTime) {
      calculateHours()
    }
  }, [startTime, endTime])
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return
    
    // For department head submitting for an employee
    if (user.role === 'department_head' && selectedEmployeeId) {
      const eligibilityCheck = checkEmployeeOvertimeEligibility(selectedEmployeeId, parseFloat(hours || "0"))
      
      if (eligibilityCheck.requiresVPApproval) {
        setVpApprovalMessage(eligibilityCheck.reason || "This request requires approval from the Super Admin as it exceeds the 104 hour limit.")
        setShowVpApprovalDialog(true)
        return
      }
      
      await handleFinalSubmit()
    } else {
      // For other users submitting for themselves
      await handleFinalSubmit()
    }
  }
  
  const handleFinalSubmit = async () => {
    setIsLoading(true)
    
    try {
      let success = false
      
      if (user?.role === 'department_head' && selectedEmployeeId) {
        // Find the selected employee's name
        const employee = departmentEmployees.find(emp => emp.id === selectedEmployeeId)
        const employeeName = employee ? employee.name : selectedEmployeeName
        
        // Department head submitting for employee
        const request = {
          employeeId: selectedEmployeeId,
          employeeName: employeeName, // Add the employeeName property here
          department: user.department,
          date,
          startTime,
          endTime,
          hours: parseFloat(hours || "0"),
          justification
        }
        
        success = await submitDepartmentOvertimeRequest([request])
      } else {
        // User submitting for themselves
        success = await submitOvertimeRequest({
          department: user.department,
          date,
          startTime,
          endTime,
          hours: parseFloat(hours || "0"),
          justification
        })
      }
      
      if (success) {
        navigate('/my-requests')
      }
    } finally {
      setIsLoading(false)
    }
  }
  
  const handleVpApprovalContinue = () => {
    setShowVpApprovalDialog(false)
    handleFinalSubmit()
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

  // Update selectedEmployeeName when selectedEmployeeId changes
  const handleEmployeeSelect = (employeeId: string) => {
    setSelectedEmployeeId(employeeId)
    
    // Find the employee's name from the department employees array
    const employee = departmentEmployees.find(emp => emp.id === employeeId)
    if (employee) {
      setSelectedEmployeeName(employee.name)
    }
  }
  
  return (
    <>
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Submit Overtime Request</CardTitle>
          <CardDescription>
            {user?.role === 'department_head' 
              ? "Submit an overtime request for an employee in your department" 
              : "Fill out this form to request overtime hours"
            }
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {user?.role === 'department_head' && (
              <div className="space-y-2">
                <Label htmlFor="employee">Employee</Label>
                <Select 
                  value={selectedEmployeeId} 
                  onValueChange={handleEmployeeSelect}
                  required
                >
                  <SelectTrigger id="employee">
                    <SelectValue placeholder="Select employee" />
                  </SelectTrigger>
                  <SelectContent>
                    {departmentEmployees.map((employee) => (
                      <SelectItem key={employee.id} value={employee.id}>
                        {employee.name} - {employee.position}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            
            {selectedEmployeeId && (
              <EmployeeOvertimeHistory employeeId={selectedEmployeeId} />
            )}
            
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
                  onValueChange={setStartTime}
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
                  onValueChange={setEndTime}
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
      
      <AlertDialog open={showVpApprovalDialog} onOpenChange={setShowVpApprovalDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Super Admin Approval Required</AlertDialogTitle>
            <AlertDialogDescription>
              {vpApprovalMessage}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleVpApprovalContinue}>Continue</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

export default OvertimeForm


import { useState, useEffect, useCallback } from "react"
import { useNavigate } from "react-router-dom"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { useOvertime } from "@/contexts/OvertimeContext"
import { useAuth } from "@/contexts/AuthContext"
import { generateTimeOptions } from "@/lib/utils"
import { EmployeeSelect } from "./form/EmployeeSelect"
import { TimeSelection } from "./form/TimeSelection"
import { JustificationInput } from "./form/JustificationInput"
import { ApprovalDialog } from "./form/ApprovalDialog"
import { OvertimeFormActions } from "./form/OvertimeFormActions"

interface OvertimeFormProps {
  onRequestSubmitted?: () => void;
}

export function OvertimeForm({ onRequestSubmitted }: OvertimeFormProps) {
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
  }, [user, getDepartmentEmployees])
  
  const calculateHours = useCallback(() => {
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
  }, [startTime, endTime])
  
  const handleEmployeeSelect = (employeeId: string, employeeName: string) => {
    setSelectedEmployeeId(employeeId)
    setSelectedEmployeeName(employeeName)
  }
  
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
        // Department head submitting for employee
        const request = {
          employeeId: selectedEmployeeId,
          employeeName: selectedEmployeeName,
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
        // If onRequestSubmitted prop is provided, call it instead of navigating
        if (onRequestSubmitted) {
          onRequestSubmitted();
        } else {
          navigate('/my-requests');
        }
      }
    } finally {
      setIsLoading(false)
    }
  }
  
  const handleVpApprovalContinue = () => {
    setShowVpApprovalDialog(false)
    handleFinalSubmit()
  }
  
  // Determine whether to show card wrapper based on context (dialog or standalone page)
  const isInDialog = !!onRequestSubmitted;
  
  const FormContent = () => (
    <>
      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          {user?.role === 'department_head' && (
            <EmployeeSelect 
              departmentEmployees={departmentEmployees}
              selectedEmployeeId={selectedEmployeeId}
              onEmployeeSelect={handleEmployeeSelect}
            />
          )}
          
          <TimeSelection
            date={date}
            startTime={startTime}
            endTime={endTime}
            hours={hours}
            timeOptions={timeOptions}
            onDateChange={setDate}
            onStartTimeChange={setStartTime}
            onEndTimeChange={setEndTime}
            onCalculateHours={calculateHours}
          />
          
          <JustificationInput
            justification={justification}
            onJustificationChange={setJustification}
          />
        </div>
        
        <div className="mt-6 flex justify-end gap-2">
          <OvertimeFormActions
            isLoading={isLoading}
            onCancel={onRequestSubmitted ? onRequestSubmitted : () => navigate(-1)}
          />
        </div>
      </form>
      
      <ApprovalDialog
        isOpen={showVpApprovalDialog}
        message={vpApprovalMessage}
        onOpenChange={setShowVpApprovalDialog}
        onContinue={handleVpApprovalContinue}
      />
    </>
  );
  
  // If form is used inside a dialog, don't wrap it in a Card
  if (isInDialog) {
    return <FormContent />;
  }
  
  // For standalone page, wrap in a Card
  return (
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
      <CardContent>
        <FormContent />
      </CardContent>
    </Card>
  );
}

export default OvertimeForm;

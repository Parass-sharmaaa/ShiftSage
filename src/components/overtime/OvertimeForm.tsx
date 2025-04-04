import { useState, useEffect, useCallback } from "react"
import { useNavigate } from "react-router-dom"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { useOvertime } from "@/contexts/OvertimeContext"
import { useAuth } from "@/contexts/AuthContext"
import { generateTimeOptions } from "@/lib/utils"
import { EmployeeSelect } from "./form/EmployeeSelect"
import { ShiftSelection } from "./form/ShiftSelection"
import { JustificationInput } from "./form/JustificationInput"
import { ApprovalDialog } from "./form/ApprovalDialog"
import { OvertimeFormActions } from "./form/OvertimeFormActions"
import { OvertimeStats } from "./form/OvertimeStats"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle } from "lucide-react"

interface OvertimeFormProps {
  onRequestSubmitted?: () => void;
}

export function OvertimeForm({ onRequestSubmitted }: OvertimeFormProps) {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { 
    submitOvertimeRequest, 
    getDepartmentEmployees,
    getAllEmployees,
    checkEmployeeOvertimeEligibility,
    submitDepartmentOvertimeRequest,
    getShifts
  } = useOvertime()
  const [isLoading, setIsLoading] = useState(false)
  
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("")
  const [selectedEmployeeName, setSelectedEmployeeName] = useState("")
  const [date, setDate] = useState("")
  const [selectedShift, setSelectedShift] = useState("")
  const [hours, setHours] = useState("")
  const [justification, setJustification] = useState("")
  const [employees, setEmployees] = useState([])
  const [shifts, setShifts] = useState([])
  const [showVpApprovalDialog, setShowVpApprovalDialog] = useState(false)
  const [vpApprovalMessage, setVpApprovalMessage] = useState("")
  const [requiresSuperAdminApproval, setRequiresSuperAdminApproval] = useState(false)
  
  useEffect(() => {
    if (user) {
      if (user.role === 'department_head' && user.department) {
        const departmentEmployees = getDepartmentEmployees(user.department)
        setEmployees(departmentEmployees)
      } else {
        const allEmployees = getAllEmployees()
        setEmployees(allEmployees)
      }
      
      const availableShifts = getShifts()
      setShifts(availableShifts)
    }
  }, [user, getDepartmentEmployees, getAllEmployees, getShifts])
  
  useEffect(() => {
    if (selectedShift) {
      const selectedShiftObj = shifts.find(shift => shift.id === selectedShift)
      if (selectedShiftObj) {
        const startHour = parseInt(selectedShiftObj.startTime.split(':')[0])
        const endHour = parseInt(selectedShiftObj.endTime.split(':')[0])
        let calculatedHours = endHour - startHour
        
        if (calculatedHours <= 0) {
          calculatedHours += 24
        }
        
        setHours(calculatedHours.toString())
      }
    }
  }, [selectedShift, shifts])
  
  useEffect(() => {
    if (selectedEmployeeId) {
      checkEligibility()
    }
  }, [selectedEmployeeId])
  
  const checkEligibility = () => {
    if (!selectedEmployeeId) return
    
    const eligibilityCheck = checkEmployeeOvertimeEligibility(selectedEmployeeId, parseFloat(hours || "0"))
    setRequiresSuperAdminApproval(!!eligibilityCheck.requiresVPApproval)
  }
  
  const handleEmployeeSelect = (employeeId: string, employeeName: string) => {
    setSelectedEmployeeId(employeeId)
    setSelectedEmployeeName(employeeName)
  }
  
  const handleShiftSelect = (shiftId: string) => {
    setSelectedShift(shiftId)
    
    if (selectedEmployeeId) {
      checkEligibility()
    }
  }
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return
    
    const shift = shifts.find(s => s.id === selectedShift)
    if (!shift) return
    
    if (user.role === 'department_head' && selectedEmployeeId) {
      const eligibilityCheck = checkEmployeeOvertimeEligibility(selectedEmployeeId, parseFloat(hours || "0"))
      
      if (eligibilityCheck.requiresVPApproval) {
        setVpApprovalMessage(eligibilityCheck.reason || "This request requires approval from the Super Admin as it exceeds the 104 hour limit.")
        setShowVpApprovalDialog(true)
        return
      }
      
      await handleFinalSubmit(shift)
    } else {
      await handleFinalSubmit(shift)
    }
  }
  
  const handleFinalSubmit = async (shift) => {
    setIsLoading(true)
    
    try {
      let success = false
      
      if (user?.role === 'department_head' && selectedEmployeeId) {
        const request = {
          employeeId: selectedEmployeeId,
          employeeName: selectedEmployeeName,
          department: user.department,
          date,
          startTime: shift.startTime,
          endTime: shift.endTime,
          hours: parseFloat(hours || "0"),
          justification,
          shiftId: shift.id
        }
        
        success = await submitDepartmentOvertimeRequest([request])
      } else {
        success = await submitOvertimeRequest({
          department: user.department,
          date,
          startTime: shift.startTime,
          endTime: shift.endTime,
          hours: parseFloat(hours || "0"),
          justification,
          shiftId: shift.id
        })
      }
      
      if (success) {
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
    const shift = shifts.find(s => s.id === selectedShift)
    if (shift) {
      handleFinalSubmit(shift)
    }
  }
  
  const isInDialog = !!onRequestSubmitted;
  
  const FormContent = () => (
    <>
      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          <EmployeeSelect 
            employees={employees}
            selectedEmployeeId={selectedEmployeeId}
            onEmployeeSelect={handleEmployeeSelect}
            isManager={user?.role === 'department_head'}
          />
          
          {selectedEmployeeId && (
            <OvertimeStats employeeId={selectedEmployeeId} />
          )}
          
          <div className="space-y-2">
            <label htmlFor="date" className="text-sm font-medium">Date</label>
            <input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
              min={new Date().toISOString().split('T')[0]}
              required
            />
          </div>
          
          <ShiftSelection 
            shifts={shifts}
            selectedShift={selectedShift}
            onShiftSelect={handleShiftSelect}
          />
          
          <div className="space-y-2">
            <label htmlFor="hours" className="text-sm font-medium">Total Hours</label>
            <input
              id="hours"
              type="number"
              value={hours}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              readOnly
            />
            <p className="text-sm text-muted-foreground">
              Hours are calculated automatically based on the selected shift
            </p>
          </div>
          
          {requiresSuperAdminApproval && (
            <Alert variant="warning" className="bg-amber-50 text-amber-800 border-amber-200">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                This request will be sent to the Super Admin for approval as it exceeds 104 overtime hours for the current month.
              </AlertDescription>
            </Alert>
          )}
          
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
  
  if (isInDialog) {
    return <FormContent />;
  }
  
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

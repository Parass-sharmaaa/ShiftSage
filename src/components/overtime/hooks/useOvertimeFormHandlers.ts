
import { User, Shift } from "@/types"
import { useNavigate } from "react-router-dom"
import { useOvertime } from "@/contexts/OvertimeContext"
import { toast } from "sonner"

interface UseOvertimeFormHandlersProps {
  user: User | null;
  selectedEmployeeId: string;
  setSelectedEmployeeId: (id: string) => void;
  setSelectedEmployeeName: (name: string) => void;
  selectedEmployeeName: string; 
  selectedShift: string;
  setSelectedShift: (id: string) => void;
  date: string;
  setDate: (date: string) => void;
  hours: string;
  setHours: (hours: string) => void;
  startTime: string;
  setStartTime: (time: string) => void;
  endTime: string;
  setEndTime: (time: string) => void;
  justification: string;
  setJustification: (justification: string) => void;
  setIsLoading: (isLoading: boolean) => void;
  shifts: Shift[];
  setShowVpApprovalDialog: (show: boolean) => void;
  setVpApprovalMessage: (message: string) => void;
  onRequestSubmitted?: () => void;
}

export function useOvertimeFormHandlers({
  user,
  selectedEmployeeId,
  setSelectedEmployeeId,
  setSelectedEmployeeName,
  selectedEmployeeName,
  selectedShift,
  setSelectedShift,
  date,
  setDate,
  hours,
  startTime,
  setStartTime,
  endTime,
  setEndTime,
  justification,
  setJustification,
  setIsLoading,
  shifts,
  setShowVpApprovalDialog,
  setVpApprovalMessage,
  onRequestSubmitted
}: UseOvertimeFormHandlersProps) {
  const navigate = useNavigate()
  const { submitOvertimeRequest, submitDepartmentOvertimeRequest, checkEmployeeOvertimeEligibility } = useOvertime()

  const handleEmployeeSelect = (employeeId: string, employeeName: string) => {
    try {
      console.log("Employee selected:", { employeeId, employeeName })
      setSelectedEmployeeId(employeeId)
      setSelectedEmployeeName(employeeName)
    } catch (error) {
      console.error("Error selecting employee:", error)
      toast.error("Failed to select employee")
    }
  }
  
  const handleShiftSelect = (shiftId: string) => {
    try {
      console.log("Shift selected:", shiftId)
      setSelectedShift(shiftId)
    } catch (error) {
      console.error("Error selecting shift:", error)
      toast.error("Failed to select shift")
    }
  }
  
  const handleTimeChange = (type: 'startTime' | 'endTime', value: string) => {
    try {
      console.log(`${type} changed:`, value)
      if (type === 'startTime') {
        setStartTime(value)
      } else {
        setEndTime(value)
      }
    } catch (error) {
      console.error(`Error changing ${type}:`, error)
      toast.error(`Failed to update ${type}`)
    }
  }
  
  const handleDateChange = (newDate: string) => {
    try {
      console.log("Date changed:", newDate)
      setDate(newDate)
    } catch (error) {
      console.error("Error changing date:", error)
      toast.error("Failed to update date")
    }
  }
  
  const handleJustificationChange = (newJustification: string) => {
    try {
      setJustification(newJustification)
    } catch (error) {
      console.error("Error updating justification:", error)
      toast.error("Failed to update justification")
    }
  }
  
  const handleSubmit = async (e: React.FormEvent) => {
    try {
      e.preventDefault()
      if (!user) {
        console.error("Cannot submit form: No user logged in")
        toast.error("You must be logged in to submit requests")
        return
      }
      
      console.log("Submitting overtime request")
      
      if (!startTime || !endTime) {
        toast.error("Please select start and end time")
        return
      }
      
      if (user.role === 'department_head' && selectedEmployeeId) {
        console.log("Checking eligibility for department head request")
        const eligibilityCheck = checkEmployeeOvertimeEligibility(selectedEmployeeId, parseFloat(hours || "0"))
        
        if (eligibilityCheck.requiresVPApproval) {
          console.log("Request requires VP approval:", eligibilityCheck.reason)
          setVpApprovalMessage(eligibilityCheck.reason || "This request requires approval from the Super Admin as it exceeds the 104 hour limit.")
          setShowVpApprovalDialog(true)
          return
        }
        
        await handleFinalSubmit()
      } else {
        await handleFinalSubmit()
      }
    } catch (error) {
      console.error("Error in form submission:", error)
      toast.error("Failed to submit overtime request")
    }
  }
  
  const handleFinalSubmit = async () => {
    try {
      setIsLoading(true)
      console.log("Finalizing overtime request submission")
      
      let success = false
      
      if (user?.role === 'department_head' && selectedEmployeeId) {
        console.log("Submitting department overtime request")
        const request = {
          employeeId: selectedEmployeeId,
          employeeName: selectedEmployeeName,
          department: user.department,
          date,
          startTime: startTime,
          endTime: endTime,
          hours: parseFloat(hours || "0"),
          justification,
          shiftId: selectedShift
        }
        
        success = await submitDepartmentOvertimeRequest([request])
        console.log("Department request submission result:", success)
      } else {
        console.log("Submitting personal overtime request")
        success = await submitOvertimeRequest({
          department: user?.department,
          date,
          startTime: startTime,
          endTime: endTime,
          hours: parseFloat(hours || "0"),
          justification,
          shiftId: selectedShift
        })
        console.log("Personal request submission result:", success)
      }
      
      if (success) {
        toast.success("Overtime request submitted successfully")
        if (onRequestSubmitted) {
          onRequestSubmitted();
        } else {
          navigate('/my-requests');
        }
      }
    } catch (error) {
      console.error("Error in final request submission:", error)
      toast.error("Failed to submit overtime request")
    } finally {
      setIsLoading(false)
    }
  }
  
  const handleVpApprovalContinue = () => {
    try {
      console.log("Continuing with VP approval flow")
      setShowVpApprovalDialog(false)
      handleFinalSubmit()
    } catch (error) {
      console.error("Error in VP approval continuation:", error)
      toast.error("Failed to proceed with request")
    }
  }
  
  const handleCancel = () => {
    try {
      console.log("Canceling overtime request")
      if (onRequestSubmitted) {
        onRequestSubmitted()
      } else {
        navigate(-1)
      }
    } catch (error) {
      console.error("Error canceling request:", error)
      toast.error("Failed to cancel request")
    }
  }

  return {
    handleEmployeeSelect,
    handleShiftSelect,
    handleDateChange,
    handleTimeChange,
    handleJustificationChange,
    handleSubmit,
    handleCancel,
    handleVpApprovalContinue
  }
}

import { User, Shift } from "@/types"
import { useNavigate } from "react-router-dom"
import { useOvertime } from "@/contexts/OvertimeContext"

interface UseOvertimeFormHandlersProps {
  user: User | null;
  selectedEmployeeId: string;
  setSelectedEmployeeId: (id: string) => void;
  setSelectedEmployeeName: (name: string) => void;
  selectedEmployeeName: string; // Add this prop to fix the error
  selectedShift: string;
  setSelectedShift: (id: string) => void;
  date: string;
  setDate: (date: string) => void;
  hours: string;
  setHours: (hours: string) => void;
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
  selectedEmployeeName, // Add this parameter to fix the error
  selectedShift,
  setSelectedShift,
  date,
  setDate,
  hours,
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
    setSelectedEmployeeId(employeeId)
    setSelectedEmployeeName(employeeName)
  }
  
  const handleShiftSelect = (shiftId: string) => {
    setSelectedShift(shiftId)
  }
  
  const handleDateChange = (newDate: string) => {
    setDate(newDate)
  }
  
  const handleJustificationChange = (newJustification: string) => {
    setJustification(newJustification)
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
  
  const handleFinalSubmit = async (shift: Shift) => {
    setIsLoading(true)
    
    try {
      let success = false
      
      if (user?.role === 'department_head' && selectedEmployeeId) {
        const request = {
          employeeId: selectedEmployeeId,
          employeeName: selectedEmployeeName, // This is where the error was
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
          department: user?.department,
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
  
  const handleCancel = () => {
    if (onRequestSubmitted) {
      onRequestSubmitted()
    } else {
      navigate(-1)
    }
  }

  return {
    handleEmployeeSelect,
    handleShiftSelect,
    handleDateChange,
    handleJustificationChange,
    handleSubmit,
    handleCancel,
    handleVpApprovalContinue
  }
}

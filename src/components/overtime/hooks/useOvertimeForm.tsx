
import { useState, useEffect, useCallback } from "react"
import { useNavigate } from "react-router-dom"
import { useOvertime } from "@/contexts/OvertimeContext"
import { useAuth } from "@/contexts/AuthContext"
import { User, Shift } from "@/types"

interface UseOvertimeFormProps {
  onRequestSubmitted?: () => void
}

export function useOvertimeForm({ onRequestSubmitted }: UseOvertimeFormProps = {}) {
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
  const [employees, setEmployees] = useState<User[]>([])
  const [shifts, setShifts] = useState<Shift[]>([])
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
  }, [selectedEmployeeId, selectedShift, hours])
  
  const checkEligibility = () => {
    if (!selectedEmployeeId || !hours) return
    
    const eligibilityCheck = checkEmployeeOvertimeEligibility(selectedEmployeeId, parseFloat(hours || "0"))
    setRequiresSuperAdminApproval(!!eligibilityCheck.requiresVPApproval)
  }
  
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
    user,
    employees,
    shifts,
    selectedEmployeeId,
    selectedEmployeeName,
    date,
    selectedShift,
    hours,
    justification,
    isLoading,
    requiresSuperAdminApproval,
    showVpApprovalDialog,
    vpApprovalMessage,
    handleEmployeeSelect,
    handleShiftSelect,
    handleDateChange,
    handleJustificationChange,
    handleSubmit,
    handleCancel,
    handleVpApprovalContinue,
    setShowVpApprovalDialog,
    setHours  // Add setHours to the return values
  }
}

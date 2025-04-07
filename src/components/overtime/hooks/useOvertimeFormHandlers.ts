
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useOvertime } from "@/contexts/overtime"
import { User } from "@/types"
import { toast } from "sonner"
import { supabase } from "@/integrations/supabase/client"

interface UseOvertimeFormHandlersProps {
  user: User | null
  selectedEmployeeId: string
  setSelectedEmployeeId: (id: string) => void
  selectedEmployeeName: string
  setSelectedEmployeeName: (name: string) => void
  selectedShift: string
  setSelectedShift: (shift: string) => void
  date: string
  setDate: (date: string) => void
  hours: string
  setHours: (hours: string) => void
  startTime: string
  setStartTime: (time: string) => void
  endTime: string
  setEndTime: (time: string) => void
  justification: string
  setJustification: (justification: string) => void
  setIsLoading: (loading: boolean) => void
  shifts: any[]
  setShowVpApprovalDialog: (show: boolean) => void
  setVpApprovalMessage: (message: string) => void
  onRequestSubmitted?: () => void
}

export function useOvertimeFormHandlers({
  user,
  selectedEmployeeId,
  setSelectedEmployeeId,
  selectedEmployeeName,
  setSelectedEmployeeName,
  selectedShift,
  setSelectedShift,
  date,
  setDate,
  hours,
  setHours,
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
  
  // Handle selecting an employee
  const handleEmployeeSelect = (employeeId: string, employeeName: string) => {
    setSelectedEmployeeId(employeeId)
    setSelectedEmployeeName(employeeName)
  }
  
  // Handle selecting a shift
  const handleShiftSelect = (shiftId: string) => {
    setSelectedShift(shiftId)
    
    // Find shift and update time values
    const shift = shifts.find(s => s.id === shiftId)
    if (shift) {
      setStartTime(shift.startTime)
      setEndTime(shift.endTime)
    }
  }
  
  // Handle changing date
  const handleDateChange = (newDate: string) => {
    setDate(newDate)
  }
  
  // Handle changing start or end time
  const handleTimeChange = (type: 'startTime' | 'endTime', value: string) => {
    if (type === 'startTime') {
      setStartTime(value)
    } else {
      setEndTime(value)
    }
  }
  
  // Handle justification text change
  const handleJustificationChange = (text: string) => {
    setJustification(text)
  }
  
  // Handle form cancellation
  const handleCancel = () => {
    navigate('/')
  }
  
  // Get company's maximum overtime hours setting
  const getCompanyMaxOvertimeHours = async (): Promise<number> => {
    try {
      const { data: settingsData, error } = await supabase
        .from('company_settings')
        .select('max_overtime_hours')
        .limit(1)
      
      if (error) throw error
      
      return settingsData && settingsData[0]?.max_overtime_hours || 104
    } catch (error) {
      console.error("Error fetching company settings:", error)
      return 104 // Default fallback
    }
  }
  
  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!selectedEmployeeId || !date || !hours || !justification) {
      toast.error('Please fill in all required fields')
      return
    }
    
    try {
      setIsLoading(true)
      
      // Check if VP approval is needed
      const eligibilityCheck = await checkEmployeeOvertimeEligibility(selectedEmployeeId, parseFloat(hours))
      
      if (eligibilityCheck.requiresVPApproval) {
        // Get max hours for more informative message
        const maxHours = await getCompanyMaxOvertimeHours()
        
        // Show confirmation dialog for VP approval
        setVpApprovalMessage(
          `This request will exceed ${maxHours} overtime hours for this employee in the current month. It will be sent to the Super Admin for approval.`
        )
        setShowVpApprovalDialog(true)
        return
      }
      
      // Proceed with normal submission
      await submitRequestToApi()
      
    } catch (error) {
      console.error('Error submitting request:', error)
      toast.error('Failed to submit request')
    } finally {
      setIsLoading(false)
    }
  }
  
  // Handle VP approval dialog continue button
  const handleVpApprovalContinue = async () => {
    setShowVpApprovalDialog(false)
    await submitRequestToApi()
  }
  
  // Submit the request to API
  const submitRequestToApi = async () => {
    try {
      setIsLoading(true)
      
      const request = {
        date,
        hours: parseFloat(hours),
        startTime,
        endTime,
        justification
      }
      
      let success = false
      
      // Use different submission method based on user role
      if (user?.role === 'department_head') {
        // Convert single request to array for department head submission
        success = await submitDepartmentOvertimeRequest(selectedEmployeeId, [request])
      } else {
        success = await submitOvertimeRequest(selectedEmployeeId, request)
      }
      
      if (success) {
        toast.success('Request submitted successfully')
        
        // Call onRequestSubmitted callback if provided (for dialog mode)
        if (onRequestSubmitted) {
          onRequestSubmitted()
        } else {
          // Navigate to home if not in dialog mode
          navigate('/')
        }
      } else {
        toast.error('Failed to submit request')
      }
    } catch (error) {
      console.error('Error submitting request:', error)
      toast.error('Failed to submit request')
    } finally {
      setIsLoading(false)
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

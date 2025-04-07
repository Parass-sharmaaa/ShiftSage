
import { useAuth } from "@/contexts/AuthContext"
import { useOvertimeFormState } from "./useOvertimeFormState"
import { useOvertimeFormHandlers } from "./useOvertimeFormHandlers"
import { useOvertimeFormEffects } from "./useOvertimeFormEffects"
import { toast } from "sonner"
import { userProfileToUser } from "@/utils/typeAdapters"

interface UseOvertimeFormProps {
  onRequestSubmitted?: () => void
}

export function useOvertimeForm({ onRequestSubmitted }: UseOvertimeFormProps = {}) {
  const { user } = useAuth()
  const adaptedUser = userProfileToUser(user)
  
  try {
    console.log("Initializing overtime form for user role:", user?.role)
    
    // Get all state variables and setters
    const state = useOvertimeFormState()
    
    // Setup effects for data loading and calculations
    useOvertimeFormEffects({
      user: adaptedUser,
      selectedEmployeeId: state.selectedEmployeeId,
      selectedShift: state.selectedShift,
      hours: state.hours,
      shifts: state.shifts,
      startTime: state.startTime,
      endTime: state.endTime,
      setEmployees: state.setEmployees,
      setShifts: state.setShifts,
      setHours: state.setHours,
      setRequiresSuperAdminApproval: state.setRequiresSuperAdminApproval
    })
    
    // Setup event handlers
    const handlers = useOvertimeFormHandlers({
      user: adaptedUser,
      selectedEmployeeId: state.selectedEmployeeId,
      setSelectedEmployeeId: state.setSelectedEmployeeId,
      selectedEmployeeName: state.selectedEmployeeName,
      setSelectedEmployeeName: state.setSelectedEmployeeName,
      selectedShift: state.selectedShift,
      setSelectedShift: state.setSelectedShift,
      date: state.date,
      setDate: state.setDate,
      hours: state.hours,
      setHours: state.setHours,
      startTime: state.startTime,
      setStartTime: state.setStartTime,
      endTime: state.endTime,
      setEndTime: state.setEndTime,
      justification: state.justification,
      setJustification: state.setJustification,
      setIsLoading: state.setIsLoading,
      shifts: state.shifts,
      setShowVpApprovalDialog: state.setShowVpApprovalDialog,
      setVpApprovalMessage: state.setVpApprovalMessage,
      onRequestSubmitted
    })
  
    // Return all necessary values and functions
    return {
      user,
      employees: state.employees,
      shifts: state.shifts,
      selectedEmployeeId: state.selectedEmployeeId,
      selectedEmployeeName: state.selectedEmployeeName,
      date: state.date,
      selectedShift: state.selectedShift,
      hours: state.hours,
      startTime: state.startTime,
      endTime: state.endTime,
      setHours: state.setHours,
      justification: state.justification,
      isLoading: state.isLoading,
      requiresSuperAdminApproval: state.requiresSuperAdminApproval,
      showVpApprovalDialog: state.showVpApprovalDialog,
      vpApprovalMessage: state.vpApprovalMessage,
      handleEmployeeSelect: handlers.handleEmployeeSelect,
      handleShiftSelect: handlers.handleShiftSelect,
      handleDateChange: handlers.handleDateChange,
      handleTimeChange: handlers.handleTimeChange,
      handleJustificationChange: handlers.handleJustificationChange,
      handleSubmit: handlers.handleSubmit,
      handleCancel: handlers.handleCancel,
      handleVpApprovalContinue: handlers.handleVpApprovalContinue,
      setShowVpApprovalDialog: state.setShowVpApprovalDialog
    }
  } catch (error) {
    console.error("Error initializing overtime form:", error)
    toast.error("Failed to initialize overtime form")
    throw error
  }
}

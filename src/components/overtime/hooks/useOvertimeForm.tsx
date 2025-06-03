import { useAuth } from "@/contexts/auth/useAuth"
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
      setEmployees: (employees) => {
        state.setEmployees(employees)
      },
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
      onRequestSubmitted,
      resetForm: state.resetForm,
      customReasonData: state.customReasonData,
      setCustomReasonData: state.setCustomReasonData,
      isCustomReason: state.isCustomReason,
      setIsCustomReason: state.setIsCustomReason,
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
      handleEmployeeSelect: handlers.handleEmployeeSelect,
      handleShiftSelect: handlers.handleShiftSelect,
      handleDateChange: handlers.handleDateChange,
      handleTimeChange: handlers.handleTimeChange,
      handleJustificationChange: handlers.handleJustificationChange,
      handleCustomReasonData: handlers.handleCustomReasonData,
      handleReasonModeChange: handlers.handleReasonModeChange,
      handleSubmit: handlers.handleSubmit,
      handleCancel: handlers.handleCancel,
      resetForm: state.resetForm,
      showVpApprovalDialog: state.showVpApprovalDialog,
      vpApprovalMessage: state.vpApprovalMessage,
      customReasonData: state.customReasonData,
      isCustomReason: state.isCustomReason,
    }
  } catch (error) {
    toast.error("Failed to initialize overtime form")
    throw error
  }
}

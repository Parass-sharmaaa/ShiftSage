
import { useAuth } from "@/contexts/AuthContext"
import { useOvertimeFormState } from "./useOvertimeFormState"
import { useOvertimeFormHandlers } from "./useOvertimeFormHandlers"
import { useOvertimeFormEffects } from "./useOvertimeFormEffects"

interface UseOvertimeFormProps {
  onRequestSubmitted?: () => void
}

export function useOvertimeForm({ onRequestSubmitted }: UseOvertimeFormProps = {}) {
  const { user } = useAuth()
  
  // Get all state variables and setters
  const state = useOvertimeFormState()
  
  // Setup effects for data loading and calculations
  useOvertimeFormEffects({
    user,
    selectedEmployeeId: state.selectedEmployeeId,
    selectedShift: state.selectedShift,
    hours: state.hours,
    shifts: state.shifts,
    setEmployees: state.setEmployees,
    setShifts: state.setShifts,
    setHours: state.setHours,
    setRequiresSuperAdminApproval: state.setRequiresSuperAdminApproval
  })
  
  // Setup event handlers
  const handlers = useOvertimeFormHandlers({
    user,
    selectedEmployeeId: state.selectedEmployeeId,
    setSelectedEmployeeId: state.setSelectedEmployeeId,
    selectedEmployeeName: state.selectedEmployeeName, // Pass the selectedEmployeeName
    setSelectedEmployeeName: state.setSelectedEmployeeName,
    selectedShift: state.selectedShift,
    setSelectedShift: state.setSelectedShift,
    date: state.date,
    setDate: state.setDate,
    hours: state.hours,
    setHours: state.setHours,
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
    setHours: state.setHours,
    justification: state.justification,
    isLoading: state.isLoading,
    requiresSuperAdminApproval: state.requiresSuperAdminApproval,
    showVpApprovalDialog: state.showVpApprovalDialog,
    vpApprovalMessage: state.vpApprovalMessage,
    handleEmployeeSelect: handlers.handleEmployeeSelect,
    handleShiftSelect: handlers.handleShiftSelect,
    handleDateChange: handlers.handleDateChange,
    handleJustificationChange: handlers.handleJustificationChange,
    handleSubmit: handlers.handleSubmit,
    handleCancel: handlers.handleCancel,
    handleVpApprovalContinue: handlers.handleVpApprovalContinue,
    setShowVpApprovalDialog: state.setShowVpApprovalDialog
  }
}

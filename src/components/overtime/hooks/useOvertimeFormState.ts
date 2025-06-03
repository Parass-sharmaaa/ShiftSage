import { useState } from "react"
import { User, Shift } from "@/types"

export function useOvertimeFormState() {
  const [isLoading, setIsLoading] = useState(false)
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("")
  const [selectedEmployeeName, setSelectedEmployeeName] = useState("")
  const [date, setDate] = useState("")
  const [selectedShift, setSelectedShift] = useState("")
  const [hours, setHours] = useState("")
  const [startTime, setStartTime] = useState("09:00")
  const [endTime, setEndTime] = useState("17:00")
  const [justification, setJustification] = useState("")
  const [employees, setEmployees] = useState<User[]>([])
  const [shifts, setShifts] = useState<Shift[]>([])
  const [showVpApprovalDialog, setShowVpApprovalDialog] = useState(false)
  const [vpApprovalMessage, setVpApprovalMessage] = useState("")
  const [requiresSuperAdminApproval, setRequiresSuperAdminApproval] = useState(false)
  const [customReasonData, setCustomReasonData] = useState<{ main_title: string; reason_text: string } | null>(null)
  const [isCustomReason, setIsCustomReason] = useState(false)
  
  const resetForm = () => {
    setIsLoading(false);
    setSelectedEmployeeId("");
    setSelectedEmployeeName("");
    setDate("");
    setSelectedShift("");
    setHours("");
    setStartTime("09:00");
    setEndTime("17:00");
    setJustification("");
    setShowVpApprovalDialog(false);
    setVpApprovalMessage("");
    setRequiresSuperAdminApproval(false);
    setCustomReasonData(null);
    setIsCustomReason(false);
  };

  return {
    isLoading,
    setIsLoading,
    selectedEmployeeId,
    setSelectedEmployeeId,
    selectedEmployeeName,
    setSelectedEmployeeName,
    date,
    setDate,
    selectedShift,
    setSelectedShift,
    hours,
    setHours,
    startTime,
    setStartTime,
    endTime,
    setEndTime,
    justification,
    setJustification,
    employees,
    setEmployees,
    shifts,
    setShifts,
    showVpApprovalDialog,
    setShowVpApprovalDialog,
    vpApprovalMessage,
    setVpApprovalMessage,
    requiresSuperAdminApproval,
    setRequiresSuperAdminApproval,
    customReasonData,
    setCustomReasonData,
    isCustomReason,
    setIsCustomReason,
    resetForm,
  }
}

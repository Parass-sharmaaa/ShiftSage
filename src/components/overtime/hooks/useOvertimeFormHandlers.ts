
import { User } from "@/types";
import { useEmployeeHandlers } from "./overtime-handlers/useEmployeeHandlers";
import { useFormInputHandlers } from "./overtime-handlers/useFormInputHandlers";
import { useNavigationHandlers } from "./overtime-handlers/useNavigationHandlers";
import { useSubmissionHandlers } from "./overtime-handlers/useSubmissionHandlers";

interface UseOvertimeFormHandlersProps {
  user: User | null;
  selectedEmployeeId: string;
  setSelectedEmployeeId: (id: string) => void;
  selectedEmployeeName: string;
  setSelectedEmployeeName: (name: string) => void;
  selectedShift: string;
  setSelectedShift: (shift: string) => void;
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
  setIsLoading: (loading: boolean) => void;
  shifts: any[];
  setShowVpApprovalDialog: (show: boolean) => void;
  setVpApprovalMessage: (message: string) => void;
  onRequestSubmitted?: () => void;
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
  // Use employee and shift handlers
  const { 
    handleEmployeeSelect,
    handleShiftSelect 
  } = useEmployeeHandlers(
    setSelectedEmployeeId,
    setSelectedEmployeeName,
    shifts,
    setSelectedShift,
    setStartTime,
    setEndTime
  );
  
  // Use form input handlers
  const { 
    handleDateChange,
    handleTimeChange,
    handleJustificationChange 
  } = useFormInputHandlers(
    setDate,
    setStartTime,
    setEndTime,
    setJustification
  );
  
  // Use navigation handlers
  const { handleCancel } = useNavigationHandlers(onRequestSubmitted);
  
  // Use submission handlers
  const { 
    handleSubmit,
    handleVpApprovalContinue 
  } = useSubmissionHandlers({
    user,
    selectedEmployeeId,
    date,
    hours,
    startTime,
    endTime,
    justification,
    setIsLoading,
    setShowVpApprovalDialog,
    setVpApprovalMessage,
    onRequestSubmitted
  });
  
  return {
    handleEmployeeSelect,
    handleShiftSelect,
    handleDateChange,
    handleTimeChange,
    handleJustificationChange,
    handleSubmit,
    handleCancel,
    handleVpApprovalContinue
  };
}

import { User, Shift } from "@/types";
import { useEmployeeHandlers } from "./overtime-handlers/useEmployeeHandlers";
import { useFormInputHandlers } from "./overtime-handlers/useFormInputHandlers";
import { useNavigationHandlers } from "./overtime-handlers/useNavigationHandlers";
import { useOvertime } from "@/contexts/overtime/useOvertime";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom"
import { UserRole } from "@/types/enums";

interface UseOvertimeFormHandlersProps {
  user: User | null;
  selectedEmployeeId: string;
  setSelectedEmployeeId: (id: string) => void;
  setSelectedEmployeeName: (name: string) => void;
  setSelectedShift: (shift: string) => void;
  date: string;
  setDate: (date: string) => void;
  hours: string;
  startTime: string;
  setStartTime: (time: string) => void;
  endTime: string;
  setEndTime: (time: string) => void;
  justification: string;
  setJustification: (justification: string) => void;
  setIsLoading: (loading: boolean) => void;
  shifts: Shift[];
  onRequestSubmitted?: () => void;
  resetForm: () => void;
}

export function useOvertimeFormHandlers({
  user,
  selectedEmployeeId,
  setSelectedEmployeeId,
  setSelectedEmployeeName,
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
  onRequestSubmitted,
  resetForm
}: UseOvertimeFormHandlersProps) {
  // Get submit function from context
  const { submitOvertimeRequest } = useOvertime();
  const navigate = useNavigate();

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
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedEmployeeId) {
      toast.error("Please select an employee");
      return;
    }
    
    if (!justification.trim()) {
      toast.error("Please provide a justification");
      return;
    }
    
    if (!date) {
      toast.error("Please select a date");
      return;
    }

    if (!startTime || !endTime) {
      toast.error("Please enter both start and end times");
      return;
    }
    
    setIsLoading(true);
    
    const requestData = {
      date,
      hours: hours, // Ensure hours state is correctly calculated/updated
      startTime,
      endTime,
      justification,
    };
    
    // Directly call the unified submit function from the context
    try {
      // Ensure submitOvertimeRequest exists before calling
      if (!submitOvertimeRequest) {
        toast.error("Submission function not available. Please try again.");
        throw new Error("submitOvertimeRequest is not available in context");
      }
      const success = await submitOvertimeRequest(selectedEmployeeId, requestData);
      if (success) {
        if (user?.role === UserRole.PLANT_MANAGER || user?.role === UserRole.DEPARTMENT_HEAD) {
          resetForm();
          navigate(-1);
        }
        if (onRequestSubmitted) {
          onRequestSubmitted(); // Call callback if provided (e.g., close dialog)
        }
      }
    } catch {
      // Error is likely already handled/toasted in submitOvertimeRequest
    } finally {
      setIsLoading(false);
    }
  };
  
  return {
    handleEmployeeSelect,
    handleShiftSelect,
    handleDateChange,
    handleTimeChange,
    handleJustificationChange,
    handleSubmit,
    handleCancel
  };
}

import { User } from "@/types";
import { toast } from "sonner";
import { useOvertime } from "@/contexts/overtime";
import { getCompanyMaxOvertimeHours } from "./useCompanySettings";
import { submitDirectOvertimeHours, DirectSubmissionProps } from "./useDirectApiSubmission";
import { useNavigationHandlers } from "./useNavigationHandlers";
import { safeErrorLog, safeLog } from "@/utils/logging";
import { supabase } from "@/integrations/supabase/client";

interface SubmissionHandlersProps {
  user: User | null;
  selectedEmployeeId: string;
  date: string;
  hours: string;
  startTime: string;
  endTime: string;
  justification: string;
  setIsLoading: (loading: boolean) => void;
  setShowVpApprovalDialog: (show: boolean) => void;
  setVpApprovalMessage: (message: string) => void;
  onRequestSubmitted?: () => void;
}

export function useSubmissionHandlers({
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
}: SubmissionHandlersProps) {
  const { 
    submitOvertimeRequest, 
    submitDepartmentOvertimeRequest, 
    prepareOvertimeRequest,
    checkEmployeeOvertimeEligibility, 
    isPendingApproval,
    submitPendingRequest
  } = useOvertime();
  
  const { handleSuccessNavigation } = useNavigationHandlers(onRequestSubmitted);
  
  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedEmployeeId || !date || !hours || !justification) {
      toast.error('Please fill in all required fields');
      return;
    }
    
    try {
      setIsLoading(true);
      
      // Simple validation to prevent errors
      const parsedHours = parseFloat(hours);
      if (isNaN(parsedHours) || parsedHours <= 0) {
        toast.error('Please enter a valid number of hours');
        setIsLoading(false);
        return;
      }
      
      const request = {
        date,
        hours: parsedHours,
        startTime,
        endTime,
        justification
      };

      // Use the prepare function from OvertimeContext
      const prepared = await prepareOvertimeRequest(selectedEmployeeId, request);
      
      if (prepared) {
        // If prepared but no approval needed, it was submitted directly
        toast.success('Request submitted successfully');
        handleSuccessNavigation();
      } else {
        // If prepare failed, try the legacy approach
        safeLog("Prepare function failed, falling back to legacy submission");
        await submitRequestToApi();
      }
      
    } catch (error) {
      safeErrorLog("SubmissionHandlers", error, "Error during form submission");
      toast.error('Failed to submit request');
    } finally {
      setIsLoading(false);
    }
  };
  
  // Handle VP approval dialog continue button
  const handleVpApprovalContinue = async () => {
    setShowVpApprovalDialog(false);
    setIsLoading(true);
    try {
      // Use submitPendingRequest from context instead of submitRequestToApi
      const result = await submitPendingRequest();
      if (result) {
        toast.success('Request submitted successfully');
        handleSuccessNavigation();
      } else {
        toast.error('Failed to submit request');
      }
    } catch (error) {
      safeErrorLog("SubmissionHandlers", error, "Error submitting approved request");
      toast.error('Failed to submit request');
    } finally {
      setIsLoading(false);
    }
  };
  
  // Legacy submission method - kept for fallback
  const submitRequestToApi = async () => {
    try {
      setIsLoading(true);
      
      const request = {
        date,
        hours: parseFloat(hours),
        startTime,
        endTime,
        justification
      };
      
      let success = false;
      
      // Use different submission method based on user role
      if (user?.role === 'department_head') {
        // For department heads, submitting a request on behalf of an employee
        // console.log("SUBMISSION DEBUG: Attempting as department head", {
        //   user,
        //   selectedEmployeeId,
        //   request
        // });
        
        // safeLog("Submitting department overtime request", { employeeId: selectedEmployeeId });
        
        try {
          // console.log("SUBMISSION DEBUG: Calling submitDepartmentOvertimeRequest", {
          //   selectedEmployeeId,
          //   request: request
          // });
          
          // Properly format the single request as an array of one item
          success = await submitDepartmentOvertimeRequest(selectedEmployeeId, [request]);
          
          // console.log("SUBMISSION DEBUG: submitDepartmentOvertimeRequest result", {
          //   success
          // });
          
          if (success) {
            toast.success('Request submitted successfully');
            handleSuccessNavigation();
            return;
          }
        } catch (deptError: unknown) {
          // Log the error but don't show toast yet - we'll try the fallback
          // console.error("SUBMISSION DEBUG: Department submission error details", {
          //   message: deptError.message,
          //   code: deptError.code,
          //   details: typeof deptError === 'object' ? JSON.stringify(deptError) : String(deptError)
          // });
          // safeErrorLog("SubmissionHandlers", deptError, "Error in department request submission");
          // Try fallback to direct API call

          // --- Begin fallback logic (was inside inner try) ---
          // First, try to get employee details from Supabase directly instead of relying on the employees array
          let employeeName = '';
          try {
            const { data: employeeData, error: nameError } = await supabase
              .from('employees')
              .select('name, department')
              .eq('id', selectedEmployeeId)
              .single();
            if (employeeData) {
              employeeName = employeeData.name;
              const submissionProps: DirectSubmissionProps = {
                employeeId: selectedEmployeeId,
                employeeName: employeeData.name,
                department: employeeData.department || user.department || '',
                date,
                hours,
                justification,
                startTime,
                endTime
              };
              const result = await submitDirectOvertimeHours(submissionProps);
              if (result.success) {
                toast.success('Request submitted successfully');
                handleSuccessNavigation();
                return;
              }
            }
          } catch (directFetchError: unknown) {
            // console.error("SUBMISSION DEBUG: Error fetching employee from Supabase:", directFetchError);
          }
          // Fallback to employee in local array if we couldn't get from Supabase
          if (!employeeName) {
            try {
              const { data: employeeData } = await supabase
                .from('employees')
                .select('name')
                .eq('id', selectedEmployeeId)
                .single();
              if (employeeData) {
                employeeName = employeeData.name;
              }
            } catch (nameError: unknown) {
              // safeErrorLog("SubmissionHandlers", nameError, "Could not fetch employee name, continuing with blank");
            }
          }
          const submissionProps: DirectSubmissionProps = {
            employeeId: selectedEmployeeId,
            employeeName: employeeName || "Unknown Employee",
            department: user.department || '',
            date,
            hours,
            justification,
            startTime,
            endTime
          };
          const result = await submitDirectOvertimeHours(submissionProps);
          if (result.success) {
            toast.success('Request submitted successfully');
            handleSuccessNavigation();
            return;
          }
          // If both methods fail, log everything we know
          // console.error("Both submission methods failed", { 
          //   originalError: deptError,
          //   directApiError: result.error
          // });
          // If both methods fail, throw the original error
          throw deptError;
        }
      } else {
        // Regular employee submission
        // safeLog("Submitting employee overtime request", { employeeId: selectedEmployeeId });
        success = await submitOvertimeRequest(selectedEmployeeId, request);
        if (success) {
          toast.success('Request submitted successfully');
          handleSuccessNavigation();
          return;
        }
      }
      
      // If we get here, submission failed but didn't throw
      toast.error('Failed to submit overtime request. Please try again.');
      
    } catch (error: unknown) {
      // safeErrorLog("SubmissionHandlers", error, "Error submitting request");
      // Show a more specific error message based on the error type
      if (error instanceof Error && error.message?.includes('not found')) {
        toast.error('Error: Unable to find employee details. Please refresh and try again.');
      } else if (error instanceof Error && error.message?.includes('permission')) {
        toast.error('Error: You do not have permission to submit this request.');
      } else {
        toast.error('Failed to submit overtime request. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };
  
  return {
    handleSubmit,
    handleVpApprovalContinue
  };
}

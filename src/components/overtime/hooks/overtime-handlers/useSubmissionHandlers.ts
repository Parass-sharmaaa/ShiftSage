import { toast } from "sonner";
import { useOvertime } from "@/contexts/overtime/useOvertime";

import { submitDirectOvertimeHours, DirectSubmissionProps } from "./useDirectApiSubmission";
import { useNavigationHandlers } from "./useNavigationHandlers";

import { supabase } from "@/integrations/supabase/client";

import { User } from '@/types'
import logger from '@/lib/logger';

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
  onRequestSubmitted
}: SubmissionHandlersProps) {
  const { 
    submitOvertimeRequest, 
    submitDepartmentOvertimeRequest, 
    prepareOvertimeRequest,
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

      // Simple validation to prevent s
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
        // Toast is shown by the API/context, no need to duplicate it here
        handleSuccessNavigation();
      } else {
        // If prepare failed, try the legacy approach
        logger.debug("Prepare function failed, falling back to legacy submission");
        await submitRequestToApi();
      }
      
    } catch {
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
    } catch {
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
        // logger.log("SUBMISSION DEBUG: Attempting as department head", {
        //   user,
        //   selectedEmployeeId,
        //   request
        // });
        
        // "Submitting department overtime request", { employeeId: selectedEmployeeId });
        
        try {
          // logger.log("SUBMISSION DEBUG: Calling submitDepartmentOvertimeRequest", {
          //   selectedEmployeeId,
          //   request: request
          // });
          
          // Properly format the single request as an array of one item
          success = await submitDepartmentOvertimeRequest(selectedEmployeeId, [request]);
          
          // logger.log("SUBMISSION DEBUG: submitDepartmentOvertimeRequest result", {
          //   success
          // });
          
          if (success) {
            toast.success('Request submitted successfully');
            handleSuccessNavigation();
            return;
          }
        } catch (deptError) {
          // Log the  but don't show toast yet - we'll try the fallback
          // console.("SUBMISSION DEBUG: Department submission  details", {
          //   message: deptError.message,
          //   code: deptError.code,
          //   details: typeof deptError === 'object' ? JSON.stringify(deptError) : String(deptError)
          // });
          // "SubmissionHandlers", deptError, "Error in department request submission");
          // Try fallback to direct API call

          // --- Begin fallback logic (was inside inner try) ---
          // First, try to get employee details from Supabase directly instead of relying on the employees array
          let employeeName = '';
          try {
            const { data: employeeData } = await supabase
              .from('employees')
              .select('name, department')
              .eq('id', selectedEmployeeId)
              .single();
            if (employeeData) {
              employeeName = employeeData.name;
              const submissionProps: DirectSubmissionProps = {
                employeeId: selectedEmployeeId,
                employeeName: employeeData.name,
                department: employeeData.department || (user.department && user.department.length > 0 ? user.department[0] : '') || '',
                date,
                hours,
                justification,
                startTime,
                endTime,
                user: user ? {
                  id: user.id,
                  name: user.name,
                  firstName: user.firstName,
                  lastName: user.lastName,
                  role: user.role,
                  companyId: user.companyId
                } : undefined
              };
              const result = await submitDirectOvertimeHours(submissionProps);
              if (result.success) {
                toast.success('Request submitted successfully');
                handleSuccessNavigation();
                return;
              }
            }
          } catch {
            // console.("SUBMISSION DEBUG: Error fetching employee from Supabase:", );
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
            } catch {
              // "SubmissionHandlers", , "Could not fetch employee name, continuing with blank");
            }
          }
          const submissionProps: DirectSubmissionProps = {
            employeeId: selectedEmployeeId,
            employeeName: employeeName || "Unknown Employee",
            department: (user.department && user.department.length > 0 ? user.department[0] : '') || '',
            date,
            hours,
            justification,
            startTime,
            endTime,
            user: user ? {
              id: user.id,
              name: user.name,
              firstName: user.firstName,
              lastName: user.lastName,
              role: user.role,
              companyId: user.companyId
            } : undefined
          };
          const result = await submitDirectOvertimeHours(submissionProps);
          if (result.success) {
            toast.success('Request submitted successfully');
            handleSuccessNavigation();
            return;
          }
          // If both methods fail, log everything we know
          // console.("Both submission methods failed", { 
          //   originalError: deptError,
          //   directApiError: result.
          // });
          // If both methods fail, throw the original 
          throw deptError;
        }
      } else {
        // Regular employee submission
        // "Submitting employee overtime request", { employeeId: selectedEmployeeId });
        success = await submitOvertimeRequest(selectedEmployeeId, request);
        if (success) {
          toast.success('Request submitted successfully');
          handleSuccessNavigation();
          return;
        }
      }
      
      // If we get here, submission failed but didn't throw
      toast.error('Failed to submit overtime request. Please try again.');
      
    } catch (err) {
      // "SubmissionHandlers", , "Error submitting request");
      // Show a more specific  message based on the  type
      if (err instanceof Error && err.message?.includes('not found')) {
        toast.error('Error: Unable to find employee details. Please refresh and try again.');
      } else if (err instanceof Error && err.message?.includes('permission')) {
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
};

export default useSubmissionHandlers;

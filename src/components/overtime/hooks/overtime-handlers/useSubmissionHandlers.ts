
import { useState } from "react";
import { User } from "@/types";
import { toast } from "sonner";
import { useOvertime } from "@/contexts/overtime";
import { getCompanyMaxOvertimeHours } from "./useCompanySettings";
import { submitDirectOvertimeHours, DirectSubmissionProps } from "./useDirectApiSubmission";
import { useNavigationHandlers } from "./useNavigationHandlers";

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
  const { submitOvertimeRequest, submitDepartmentOvertimeRequest, checkEmployeeOvertimeEligibility } = useOvertime();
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
      
      // Check if VP approval is needed
      const eligibilityCheck = await checkEmployeeOvertimeEligibility(selectedEmployeeId, parseFloat(hours));
      
      if (eligibilityCheck.requiresVPApproval) {
        // Get max hours for more informative message
        const maxHours = await getCompanyMaxOvertimeHours();
        
        // Show confirmation dialog for VP approval
        setVpApprovalMessage(
          `This request will exceed ${maxHours} overtime hours for this employee in the current month. It will be sent to the Super Admin for approval.`
        );
        setShowVpApprovalDialog(true);
        return;
      }
      
      // Proceed with normal submission
      await submitRequestToApi();
      
    } catch (error) {
      console.error('Error submitting request:', error);
      toast.error('Failed to submit request');
    } finally {
      setIsLoading(false);
    }
  };
  
  // Handle VP approval dialog continue button
  const handleVpApprovalContinue = async () => {
    setShowVpApprovalDialog(false);
    await submitRequestToApi();
  };
  
  // Submit the request to API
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
      
      console.log("User role:", user?.role, "submitting for employee:", selectedEmployeeId);
      
      // Use different submission method based on user role
      if (user?.role === 'department_head') {
        // For department heads, we're submitting a request on behalf of an employee
        const employeeRequest = {
          ...request,
          employeeId: selectedEmployeeId
        };
        
        success = await submitDepartmentOvertimeRequest(selectedEmployeeId, [request]);
        
        // If the context method fails, fallback to direct API call
        if (!success) {
          console.log("Falling back to direct API call for department head");
          const submissionProps: DirectSubmissionProps = {
            employeeId: selectedEmployeeId,
            date,
            hours,
            justification,
            startTime,
            endTime
          };
          const result = await submitDirectOvertimeHours(submissionProps);
          success = result.success;
        }
      } else {
        success = await submitOvertimeRequest(selectedEmployeeId, request);
      }
      
      if (success) {
        toast.success('Request submitted successfully');
        handleSuccessNavigation();
      } else {
        toast.error('Failed to submit request');
      }
    } catch (error) {
      console.error('Error submitting request:', error);
      toast.error('Failed to submit request');
    } finally {
      setIsLoading(false);
    }
  };
  
  return {
    handleSubmit,
    handleVpApprovalContinue
  };
}

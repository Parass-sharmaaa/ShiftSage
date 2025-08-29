import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SearchEmployeeInput } from "@/components/overtime/components/SearchEmployeeInput";
import { User, UserRole } from "@/types";
import { AlertCircle, CheckCircle } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

/**
 * Data structure for role assignment
 */
interface RoleAssignmentData {
  employeeId: string;
  employeeName: string;
  employeeEmail: string;
  newEmail: string;
  department: string;
  companyId: string;
}

interface AssignRoleModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userRole?: UserRole;
  userDepartment?: string[];
  companyId?: string | null;
  onRoleAssign?: (data: RoleAssignmentData) => Promise<void>;
}

/**
 * Modal component for department heads to assign roles to employees
 * Features employee search with department filtering and email input
 * 
 * FLOW:
 * 1. Department Head triggers invite-superintendent (this modal)
 * 2. New Superintendent's first login triggers ensure-profile (AuthContext)
 */
export function AssignRoleModal({
  open,
  onOpenChange,
  userRole,
  userDepartment,
  companyId,
  onRoleAssign
}: AssignRoleModalProps) {
  const [selectedEmployee, setSelectedEmployee] = useState<User | null>(null);
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{ employee?: string; email?: string }>({});

  // Reset form when modal opens/closes
  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      // Reset form when closing
      setSelectedEmployee(null);
      setEmail("");
      setErrors({});
    }
    onOpenChange(newOpen);
  };

  // Validate form fields
  const validateForm = () => {
    const newErrors: { employee?: string; email?: string } = {};

    if (!selectedEmployee) {
      newErrors.employee = "Please select an employee";
    }

    if (!email.trim()) {
      newErrors.email = "Email address is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      newErrors.email = "Please enter a valid email address";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * Call the invite-superintendent Supabase Edge Function
   * This function:
   * 1. Sends invitation email to the new superintendent
   * 2. Creates profile immediately with proper company_id and department
   * 3. Returns success with user_id
   */
  const callInviteSuperintendent = async (): Promise<{ success: boolean; user_id?: string; error?: string }> => {
    try {
      // Get current session to extract JWT token
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !session?.access_token) {
        throw new Error('No valid session found. Please log in again.');
      }

      // Get the Supabase function URL from environment
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      if (!supabaseUrl) {
        throw new Error('Supabase URL not configured');
      }

      // Extract project ID from URL (e.g., https://dgffmitjlhvgwgesohmh.supabase.co)
      const projectId = supabaseUrl.match(/https:\/\/([^.]+)\.supabase\.co/)?.[1];
      if (!projectId) {
        throw new Error('Invalid Supabase URL format');
      }

      const functionUrl = `https://${projectId}.functions.supabase.co/invite-superintendent`;

      // Prepare payload for invite-superintendent function
      const payload = {
        email: email.trim(),
        employee_id: selectedEmployee?.employee_id || null,
        employee_name: selectedEmployee?.name || '',
        first_name: selectedEmployee?.firstName || null,
        last_name: selectedEmployee?.lastName || null,
        department: Array.isArray(selectedEmployee?.department) 
          ? selectedEmployee.department[0] || null
          : selectedEmployee?.department || null
      };

      // Call the Edge Function
      const response = await fetch(functionUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      });

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(responseData.error || `HTTP ${response.status}: ${response.statusText}`);
      }

      return { success: true, user_id: responseData.user_id };
    } catch (error) {
      console.error('Error calling invite-superintendent:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error occurred' 
      };
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Call the Supabase Edge Function
      const result = await callInviteSuperintendent();
      
      if (result.success) {
        // Show success toast with department information
        const departmentName = Array.isArray(selectedEmployee?.department) 
          ? selectedEmployee?.department[0] || 'Unknown Department'
          : selectedEmployee?.department || 'Unknown Department';
        
        toast.success(
          `${selectedEmployee?.name} has been invited as superintendent of ${departmentName} department. Check their email for the invitation.`,
          { duration: 5000 }
        );
        
        // Update local state to reflect new superintendent if callback provided
        if (onRoleAssign && selectedEmployee && companyId) {
          try {
            await onRoleAssign({
              employeeId: selectedEmployee.id,
              employeeName: selectedEmployee.name,
              employeeEmail: selectedEmployee.email,
              newEmail: email.trim(),
              department: Array.isArray(selectedEmployee.department) 
                ? selectedEmployee.department[0] || ''
                : selectedEmployee.department || '',
              companyId
            });
          } catch (error) {
            console.warn('Failed to update local state:', error);
            // Don't block the success flow if state update fails
          }
        }
        
        // Close modal on success
        handleOpenChange(false);
      } else {
        // Show error toast
        toast.error(`Failed to invite superintendent: ${result.error}`, { duration: 5000 });
      }
    } catch (error) {
      console.error('Error assigning role:', error);
      toast.error('An unexpected error occurred. Please try again.', { duration: 5000 });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    handleOpenChange(false);
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmail(value);
    
    // Clear email error when user starts typing
    if (errors.email && value.trim()) {
      setErrors(prev => ({ ...prev, email: undefined }));
    }
  };

  const handleEmployeeChange = (employee: User | null) => {
    setSelectedEmployee(employee);
    
    // Clear employee error when user selects an employee
    if (errors.employee && employee) {
      setErrors(prev => ({ ...prev, employee: undefined }));
    }
  };

  const isFormValid = selectedEmployee && email.trim() && Object.keys(errors).length === 0;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="w-full max-w-[500px] p-6">
        <DialogHeader className="pb-4">
          <DialogTitle className="text-lg font-semibold">Make Superintendent</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-2">
          {/* Employee Selection */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Employee</Label>
            <SearchEmployeeInput 
              value={selectedEmployee?.id || ''}
              onChange={handleEmployeeChange}
              userRole={userRole}
              userDepartment={userDepartment}
              hideLabel
            />
            {selectedEmployee && (
              <div className="flex items-center gap-2 text-xs text-green-600 dark:text-green-400 mt-1">
                <CheckCircle className="h-3 w-3" />
                Selected: {selectedEmployee.employee_id} - {selectedEmployee.name}
              </div>
            )}
            {errors.employee && (
              <div className="flex items-center gap-2 text-xs text-red-600 dark:text-red-400 mt-1">
                <AlertCircle className="h-3 w-3" />
                {errors.employee}
              </div>
            )}
          </div>
          
          {/* Department Display */}
          {selectedEmployee && (
            <div className="space-y-2">
              <Label className="text-sm font-medium">Department</Label>
              <div className="h-11 px-3 py-2 bg-muted border border-input rounded-md text-sm flex items-center">
                <span className="text-foreground">
                  {Array.isArray(selectedEmployee.department) 
                    ? selectedEmployee.department[0] || 'Not assigned'
                    : selectedEmployee.department || 'Not assigned'}
                </span>
              </div>
              <div className="text-xs text-muted-foreground">
                This employee will be appointed as superintendent for this department
              </div>
            </div>
          )}
          
          {/* Email Input */}
          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-medium">
              Email Address
            </Label>
            
            {/* Verification Alert */}
            <div className="bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 rounded-md p-3">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-4 w-4 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                <div className="text-xs text-blue-800 dark:text-blue-200">
                  <p>This email will be used for employee verification. Please ensure you enter the correct email address.</p>
                </div>
              </div>
            </div>
            
            <Input
              id="email"
              type="email"
              value={email}
              onChange={handleEmailChange}
              placeholder="Enter email address"
              className={`h-11 ${errors.email ? 'border-red-500 focus:border-red-500' : ''}`}
            />
            {errors.email && (
              <div className="flex items-center gap-2 text-xs text-red-600 dark:text-red-400 mt-1">
                <AlertCircle className="h-3 w-3" />
                {errors.email}
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="pt-4">
          <Button 
            type="button" 
            variant="outline" 
            onClick={handleCancel}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={!isFormValid || isSubmitting}
            className="min-w-[80px]"
          >
            {isSubmitting ? "Inviting..." : "Invite"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

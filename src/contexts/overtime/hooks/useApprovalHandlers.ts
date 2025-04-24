import { useState } from 'react'
import { toast } from 'sonner'
import { User, OvertimeRequest, OvertimeStatus } from '@/types'
import { supabase } from '@/integrations/supabase/client'
import { logger } from '@/utils/logger';

type SetOvertimeRequestsAction = React.Dispatch<React.SetStateAction<OvertimeRequest[]>>

/**
 * Hook for handling overtime approval and rejection logic.
 * Provides functions for standard and VP (Super Admin) approval, as well as rejection.
 */
export function useApprovalHandlers(
  user: User | null, 
  setOvertimeRequests: SetOvertimeRequestsAction
) {
  const [isApproving, setIsApproving] = useState(false)
  const [isRejecting, setIsRejecting] = useState(false)
  
  /**
   * Approve an overtime request. Handles both standard and VP approval logic.
   * @param requestId - The ID of the request to approve
   * @param comment - The approval comment
   * @returns Promise<boolean> indicating success
   */
  const approveOvertimeRequest = async (requestId: string, comment: string): Promise<boolean> => {
    if (!user) {
      toast.error("You must be logged in to approve requests")
      return false
    }
    
    if (!comment || !comment.trim()) {
      toast.error("Please provide a comment before approving")
      return false
    }
    
    try {
      setIsApproving(true)
      
      // First, get the request to check if it requires VP approval
      const { data: request, error: fetchError } = await supabase
        .from('overtime_requests')
        .select('*')
        .eq('id', requestId)
        .single()
      
      if (fetchError) {
        logger.error("Error fetching request details:", fetchError instanceof Error ? fetchError.message : String(fetchError))
        throw fetchError
      }

      // --- DEBUG LOGGING FOR APPROVAL FLOW ---
      logger.debug('[APPROVAL] Attempting to approve request', {
        requestId,
        request: request ? {
          id: request.id,
          status: request.status,
          hours: request.hours,
          total_monthly_hours: request.total_monthly_hours,
          vp_approval_required: request.vp_approval_required,
          submitted_by_id: request.submitted_by_id,
          submitter_id: request.submitter_id,
          employee_id: request.employee_id
        } : undefined,
        user: user ? {
          id: user.id,
          role: user.role,
          name: user.name
        } : undefined,
        requestStatus: request.status,
        requestHours: request.hours,
        requestMonthlyHours: request.total_monthly_hours,
        requestVpApprovalRequired: request.vp_approval_required,
      });
      // ---------------------------------------

      // Check if the user is trying to approve their own request
      const userIsRequestSubmitter = user.id === request.submitted_by_id || user.id === request.submitter_id || user.id === request.employee_id

      // Department heads cannot approve requests they submitted
      if (user.role === 'department_head' && userIsRequestSubmitter) {
        toast.error("You cannot approve requests you've submitted yourself")
        logger.debug('[APPROVAL] Blocked: department head cannot approve own request', { userId: user.id, requestId });
        return false
      }
      
      const requiresVPApproval = request.vp_approval_required || request.status === 'pending_vp_approval'
      logger.debug('[APPROVAL] VP Approval Check', {
        requiresVPApproval,
        userRole: user.role,
        requestStatus: request.status,
        requestVpApprovalRequired: request.vp_approval_required,
      });
      
      // Check permissions
      if (requiresVPApproval && user.role !== 'super_admin') {
        toast.error("This request requires Super Admin approval due to exceeding overtime threshold")
        logger.debug('[APPROVAL] Blocked: VP approval required but user not super_admin', { userRole: user.role });
        return false
      }
      
      // For super_admin approving a VP request
      if (requiresVPApproval && user.role === 'super_admin') {
        logger.debug('[APPROVAL] Routing to approveOvertimeRequestAsVP', { requestId });
        return approveOvertimeRequestAsVP(requestId, comment)
      }
      
      // Regular approval for plant_manager or other roles
      if (!requiresVPApproval) {
        // Update the request in Supabase
        const { error } = await supabase
          .from('overtime_requests')
          .update({
            status: 'approved',
            updated_at: new Date().toISOString(),
            approver_id: user.id,
            approver_name: user.name,
            approver_comment: comment
          })
          .eq('id', requestId)
        
        if (error) {
          logger.error("Supabase error while approving request:", error instanceof Error ? error.message : String(error))
          throw error
        }
        
        // Update the local state
        setOvertimeRequests((prev: OvertimeRequest[]) => 
          prev.map((req) => 
            req.id === requestId
              ? {
                  ...req,
                  status: 'approved' as OvertimeStatus,
                  updatedAt: new Date().toISOString(),
                  approverId: user.id,
                  approverName: user.name,
                  approverComment: comment
                }
              : req
          )
        )
        
        toast.success("Request approved successfully")
        return true
      }
      
      return false
    } catch (error: unknown) {
      logger.error('Error approving overtime request:', error instanceof Error ? error.message : String(error))
      toast.error("Failed to approve request")
      return false
    } finally {
      setIsApproving(false)
    }
  }
  
  /**
   * Reject an overtime request.
   * @param requestId - The ID of the request to reject
   * @param comment - The rejection reason
   * @returns Promise<boolean> indicating success
   */
  const rejectOvertimeRequest = async (requestId: string, comment: string): Promise<boolean> => {
    if (!user) {
      toast.error("You must be logged in to reject requests")
      return false
    }
    
    if (!comment || !comment.trim()) {
      toast.error("Please provide a reason for rejection")
      return false
    }
    
    try {
      setIsRejecting(true)
      
      // Update the request in Supabase
      const { error } = await supabase
        .from('overtime_requests')
        .update({
          status: 'rejected',
          updated_at: new Date().toISOString(),
          approver_id: user.id,
          approver_name: user.name,
          approver_comment: comment
        })
        .eq('id', requestId)
      
      if (error) {
        logger.error("Supabase error while rejecting request:", error)
        throw error
      }
      
      // Update the local state
      setOvertimeRequests((prev: OvertimeRequest[]) => 
        prev.map((req) => 
          req.id === requestId
            ? {
                ...req,
                status: 'rejected' as OvertimeStatus,
                updatedAt: new Date().toISOString(),
                approverId: user.id,
                approverName: user.name,
                approverComment: comment
              }
            : req
        )
      )
      
      toast.success("Request rejected successfully")
      return true
    } catch (error: unknown) {
      logger.error('Error rejecting overtime request:', error instanceof Error ? error.message : String(error))
      toast.error("Failed to reject request")
      return false
    } finally {
      setIsRejecting(false)
    }
  }
  
  /**
   * Approve an overtime request as a Super Admin (VP approval).
   * Updates the standard approver fields.
   * @param requestId - The ID of the request to approve
   * @param comment - The approval comment
   * @returns Promise<boolean> indicating success
   */
  const approveOvertimeRequestAsVP = async (requestId: string, comment: string): Promise<boolean> => {
    if (!user || user.role !== 'super_admin') {
      toast.error("Only Super Admins can approve these requests")
      return false
    }
    
    if (!comment || !comment.trim()) {
      toast.error("Please provide a comment before approving")
      return false
    }
    
    try {
      setIsApproving(true)
      
      // Update the request in Supabase using the standard approver columns
      const { error } = await supabase
        .from('overtime_requests')
        .update({
          status: 'approved',
          updated_at: new Date().toISOString(),
          approver_id: user.id,       // Use standard approver_id
          approver_name: user.name,     // Use standard approver_name
          approver_comment: comment     // Use standard approver_comment
        })
        .eq('id', requestId)
      
      if (error) {
        logger.error("Supabase error while VP approving request:", error instanceof Error ? error.message : String(error))
        throw error
      }
      
      // Update the local state using standard approver fields
      setOvertimeRequests((prev: OvertimeRequest[]) => 
        prev.map((req) => 
          req.id === requestId
            ? {
                ...req,
                status: 'approved' as OvertimeStatus,
                updatedAt: new Date().toISOString(),
                approverId: user.id,       // Use standard approverId
                approverName: user.name,     // Use standard approverName
                approverComment: comment    // Use standard approverComment
              }
            : req
        )
      )
      
      toast.success("Approval granted successfully") // Changed toast message slightly
      return true
    } catch (error: unknown) {
      logger.error('Error approving VP request:', error instanceof Error ? error.message : String(error))
      toast.error("Approval failed", {
        description: "There was an error approving the request"
      })
      return false
    } finally {
      setIsApproving(false)
    }
  }
  
  return {
    approveOvertimeRequest,
    rejectOvertimeRequest,
    approveOvertimeRequestAsVP,
    isApproving,
    isRejecting
  }
}

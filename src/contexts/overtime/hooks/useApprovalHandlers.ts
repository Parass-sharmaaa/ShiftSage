import { useState } from 'react'
import { toast } from 'sonner'
import { User, OvertimeRequest, OvertimeStatus } from '@/types'
import { supabase } from '@/integrations/supabase/client'
import { logger } from '@/utils/logger';
import { checkAndUpdateVpApprovalStatus } from '@/utils/overtimeUtils';

type SetOvertimeRequestsAction = React.Dispatch<React.SetStateAction<OvertimeRequest[]>>

/**
 * Hook for handling overtime approval and rejection logic.
 * Provides functions for standard and VP (Super Admin) approval, as well as rejection.
 */
export function useApprovalHandlers(
  user: User | null, 
  setOvertimeRequests: SetOvertimeRequestsAction,
  fetchRequests: () => Promise<boolean>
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

      // Check if the user is trying to approve their own request
      const userIsRequestSubmitter = user.id === request.submitted_by_id || user.id === request.submitter_id || user.id === request.employee_id

      // Department heads cannot approve requests they submitted
      if (user.role === 'department_head' && userIsRequestSubmitter) {
        toast.error("You cannot approve requests you've submitted yourself")
        logger.debug('[APPROVAL] Blocked: department head cannot approve own request', { userId: user.id, requestId });
        return false
      }
      
      // Check if this request requires VP approval based on total hours
      const { requiresVpApproval, updatedRequest } = await checkAndUpdateVpApprovalStatus(
        request.employee_id,
        requestId,
        request.date,
        request.hours
      );

      // Update local state with the latest request status
      if (updatedRequest) {
        setOvertimeRequests(prev => 
          prev.map(req => 
            req.id === requestId ? updatedRequest : req
          )
        );

        // If the status was updated to pending_vp_approval, we're done
        if (updatedRequest.status === 'pending_vp_approval') {
          toast.info("Request requires VP approval due to exceeding overtime threshold")
          return true
        }
      }
      
      logger.debug('[APPROVAL] VP Approval Check', {
        requiresVpApproval,
        userRole: user.role,
        requestStatus: updatedRequest?.status || request.status,
      });
      
      // Check permissions
      if (requiresVpApproval && user.role !== 'super_admin') {
        toast.error("This request requires Super Admin approval due to exceeding overtime threshold")
        logger.debug('[APPROVAL] Blocked: VP approval required but user not super_admin', { userRole: user.role });
        return false
      }
      
      // For super_admin approving a VP request
      if (requiresVpApproval && user.role === 'super_admin') {
        logger.debug('[APPROVAL] Routing to approveOvertimeRequestAsVP', { requestId });
        return approveOvertimeRequestAsVP(requestId, comment)
      }
      
      // Regular approval for plant_manager or other roles
      if (!requiresVpApproval) {
        // Update the request in Supabase
        const { error } = await supabase
          .from('overtime_requests')
          .update({
            status: 'approved',
            updated_at: new Date().toISOString(),
            approver_id: user.id,
            approver_name: user.name,
            approver_comment: comment,
            vp_approval_required: false // Explicitly set to false for clarity
          })
          .eq('id', requestId)
        
        if (error) {
          logger.error("Supabase error while approving request:", error instanceof Error ? error.message : String(error))
          throw error
        }
        
        // Refresh the data instead of updating local state
        await fetchRequests()
        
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
      
      // Refresh the data instead of updating local state
      await fetchRequests()
      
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
   * Approve an overtime request as a VP (super_admin only)
   */
  const approveOvertimeRequestAsVP = async (requestId: string, comment: string): Promise<boolean> => {
    if (!user || user.role !== 'super_admin') {
      toast.error("Only Super Admins can approve VP-level requests")
      return false
    }

    if (!comment || !comment.trim()) {
      toast.error("Please provide a comment before approving")
      return false
    }

    try {
      setIsApproving(true)

      // Get the current request data first
      const { data: request, error: fetchError } = await supabase
        .from('overtime_requests')
        .select('*')
        .eq('id', requestId)
        .single()

      if (fetchError) {
        logger.error("Error fetching request for VP approval:", fetchError instanceof Error ? fetchError.message : String(fetchError))
        throw fetchError
      }

      // Check if this request still requires VP approval based on total hours
      const { requiresVpApproval, updatedRequest } = await checkAndUpdateVpApprovalStatus(
        request.employee_id,
        requestId,
        request.date,
        request.hours
      );

      // Update local state with any changes from the check
      if (updatedRequest) {
        setOvertimeRequests(prev => 
          prev.map(req => 
            req.id === requestId ? { ...req, ...updatedRequest } : req
          )
        );
      }

      // Verify the request still needs VP approval
      if (!requiresVpApproval) {
        toast.error("This request no longer requires VP approval")
        return false
      }

      // Proceed with VP approval
      const { error: updateError } = await supabase
        .from('overtime_requests')
        .update({
          status: 'approved',
          updated_at: new Date().toISOString(),
          approver_id: user.id,
          approver_name: user.name,
          approver_comment: comment,
          vp_approval_required: true, // Keep this true to indicate it was a VP approval
          vp_approved_at: new Date().toISOString(),
          vp_approver_id: user.id,
          vp_approver_name: user.name
        })
        .eq('id', requestId)

      if (updateError) {
        logger.error("Error during VP approval update:", updateError instanceof Error ? updateError.message : String(updateError))
        throw updateError
      }

      // Refresh the data instead of updating local state
      await fetchRequests()

      toast.success("Request approved successfully by VP")
      return true

    } catch (error: unknown) {
      logger.error('Error during VP approval:', error instanceof Error ? error.message : String(error))
      toast.error("Failed to approve request")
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

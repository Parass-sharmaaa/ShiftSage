
import { useState } from 'react'
import { toast } from 'sonner'
import { User, OvertimeRequest, OvertimeStatus } from '@/types'
import { supabase } from '@/integrations/supabase/client'

type SetOvertimeRequestsAction = React.Dispatch<React.SetStateAction<OvertimeRequest[]>>

export function useApprovalHandlers(
  user: User | null, 
  setOvertimeRequests: SetOvertimeRequestsAction
) {
  const [isApproving, setIsApproving] = useState(false)
  const [isRejecting, setIsRejecting] = useState(false)
  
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
        console.error("Supabase error while approving request:", error)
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
    } catch (error: any) {
      console.error('Error approving overtime request:', error.message)
      toast.error("Failed to approve request")
      return false
    } finally {
      setIsApproving(false)
    }
  }
  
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
        console.error("Supabase error while rejecting request:", error)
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
    } catch (error: any) {
      console.error('Error rejecting overtime request:', error.message)
      toast.error("Failed to reject request")
      return false
    } finally {
      setIsRejecting(false)
    }
  }
  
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
      
      // Update the request in Supabase
      const { error } = await supabase
        .from('overtime_requests')
        .update({
          status: 'approved',
          updated_at: new Date().toISOString(),
          vp_approver_id: user.id,
          vp_approver_name: user.name,
          vp_approver_comment: comment
        })
        .eq('id', requestId)
      
      if (error) {
        console.error("Supabase error while VP approving request:", error)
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
                vpApproverId: user.id, 
                vpApproverName: user.name,
                vpApproverComment: comment
              }
            : req
        )
      )
      
      toast.success("VP approval granted successfully")
      return true
    } catch (error: any) {
      console.error('Error approving request as VP:', error.message)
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

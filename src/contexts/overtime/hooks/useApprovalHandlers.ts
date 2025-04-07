
import { useState } from 'react'
import { toast } from 'sonner'
import { User, OvertimeRequest } from '@/types'
import { supabase } from '@/integrations/supabase/client'

export function useApprovalHandlers(
  user: User | null,
  setOvertimeRequests: React.Dispatch<React.SetStateAction<OvertimeRequest[]>>
) {
  const [isApproving, setIsApproving] = useState(false)
  const [isRejecting, setIsRejecting] = useState(false)

  const approveOvertimeRequest = async (requestId: string, comment: string): Promise<boolean> => {
    if (!user) {
      toast.error('You must be logged in to approve requests')
      return false
    }
    
    try {
      setIsApproving(true)
      
      // Update the request in Supabase
      const { error } = await supabase
        .from('overtime_requests')
        .update({
          status: 'approved',
          approver_id: user.id,
          approver_name: user.name,
          approver_comment: comment,
          updated_at: new Date().toISOString()
        })
        .eq('id', requestId)
      
      if (error) throw error
      
      // Update the requests in state
      setOvertimeRequests((prev) => {
        return prev.map(request =>
          request.id === requestId
            ? {
                ...request,
                status: 'approved',
                approverId: user.id,
                approverName: user.name,
                approverComment: comment,
                updatedAt: new Date().toISOString()
              }
            : request
        )
      })
      
      toast.success('Overtime request approved')
      return true
    } catch (error: any) {
      console.error('Error approving overtime request:', error.message)
      toast.error('Failed to approve overtime request')
      return false
    } finally {
      setIsApproving(false)
    }
  }

  const rejectOvertimeRequest = async (requestId: string, comment: string): Promise<boolean> => {
    if (!user) {
      toast.error('You must be logged in to reject requests')
      return false
    }
    
    try {
      setIsRejecting(true)
      
      // Update the request in Supabase
      const { error } = await supabase
        .from('overtime_requests')
        .update({
          status: 'rejected',
          approver_id: user.id,
          approver_name: user.name,
          approver_comment: comment,
          updated_at: new Date().toISOString()
        })
        .eq('id', requestId)
      
      if (error) throw error
      
      // Update the requests in state
      setOvertimeRequests((prev) => {
        return prev.map(request =>
          request.id === requestId
            ? {
                ...request,
                status: 'rejected',
                approverId: user.id,
                approverName: user.name,
                approverComment: comment,
                updatedAt: new Date().toISOString()
              }
            : request
        )
      })
      
      toast.success('Overtime request rejected')
      return true
    } catch (error: any) {
      console.error('Error rejecting overtime request:', error.message)
      toast.error('Failed to reject overtime request')
      return false
    } finally {
      setIsRejecting(false)
    }
  }

  const approveOvertimeRequestAsVP = async (requestId: string, comment: string): Promise<boolean> => {
    if (!user || user.role !== 'plant_manager') {
      toast.error('Only plant managers can approve VP-level requests')
      return false
    }
    
    try {
      setIsApproving(true)
      
      // Update the request in Supabase
      const { error } = await supabase
        .from('overtime_requests')
        .update({
          status: 'approved',
          approver_id: user.id,
          approver_name: user.name,
          approver_comment: comment,
          updated_at: new Date().toISOString(),
        })
        .eq('id', requestId)
        .eq('status', 'pending_vp_approval')
      
      if (error) throw error
      
      // Update the requests in state
      setOvertimeRequests((prev) => {
        return prev.map(request =>
          request.id === requestId
            ? {
                ...request,
                status: 'approved',
                approverId: user.id,
                approverName: user.name,
                approverComment: comment,
                updatedAt: new Date().toISOString()
              }
            : request
        )
      })
      
      toast.success('VP-level overtime request approved')
      return true
    } catch (error: any) {
      console.error('Error approving VP-level overtime request:', error.message)
      toast.error('Failed to approve VP-level overtime request')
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

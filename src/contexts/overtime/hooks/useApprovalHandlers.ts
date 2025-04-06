
import { useCallback } from 'react'
import { OvertimeRequest, OvertimeStatus, User } from '@/types'
import { toast } from "sonner"
import { supabase } from "@/integrations/supabase/client"

export function useApprovalHandlers(
  user: User | null,
  setOvertimeRequests: React.Dispatch<React.SetStateAction<OvertimeRequest[]>>
) {
  // Approval handler
  const approveOvertimeRequest = useCallback(async (requestId: string, comment: string): Promise<boolean> => {
    try {
      if (!user) {
        toast.error("You must be logged in to approve requests")
        return false
      }

      const { data: updatedRequest, error } = await supabase
        .from('overtime_requests')
        .update({
          status: 'approved' as OvertimeStatus,
          approver_id: user.id,
          approver_name: user.name || user.email,
          approver_comment: comment,
          updated_at: new Date().toISOString()
        })
        .eq('id', requestId)
        .select()

      if (error) {
        throw error
      }

      // Map database response to app model
      const mappedRequest: OvertimeRequest = {
        id: updatedRequest[0].id,
        employeeId: updatedRequest[0].employee_id,
        employeeName: updatedRequest[0].employee_name,
        department: updatedRequest[0].department,
        date: updatedRequest[0].date,
        hours: updatedRequest[0].hours,
        startTime: updatedRequest[0].start_time,
        endTime: updatedRequest[0].end_time,
        justification: updatedRequest[0].justification,
        status: updatedRequest[0].status as OvertimeStatus,
        submittedAt: updatedRequest[0].submitted_at,
        updatedAt: updatedRequest[0].updated_at,
        approverId: updatedRequest[0].approver_id,
        approverName: updatedRequest[0].approver_name,
        approverComment: updatedRequest[0].approver_comment
      }

      // Update the local state
      setOvertimeRequests(prev => 
        prev.map(req => req.id === requestId ? mappedRequest : req)
      )

      toast.success("Request approved successfully")
      return true
    } catch (error) {
      console.error('Error approving request:', error)
      toast.error('Failed to approve request')
      return false
    }
  }, [user, setOvertimeRequests])

  // Rejection handler
  const rejectOvertimeRequest = useCallback(async (requestId: string, comment: string): Promise<boolean> => {
    try {
      if (!user) {
        toast.error("You must be logged in to reject requests")
        return false
      }

      const { data: updatedRequest, error } = await supabase
        .from('overtime_requests')
        .update({
          status: 'rejected' as OvertimeStatus,
          approver_id: user.id,
          approver_name: user.name || user.email,
          approver_comment: comment,
          updated_at: new Date().toISOString()
        })
        .eq('id', requestId)
        .select()

      if (error) {
        throw error
      }

      // Map database response to app model
      const mappedRequest: OvertimeRequest = {
        id: updatedRequest[0].id,
        employeeId: updatedRequest[0].employee_id,
        employeeName: updatedRequest[0].employee_name,
        department: updatedRequest[0].department,
        date: updatedRequest[0].date,
        hours: updatedRequest[0].hours,
        startTime: updatedRequest[0].start_time,
        endTime: updatedRequest[0].end_time,
        justification: updatedRequest[0].justification,
        status: updatedRequest[0].status as OvertimeStatus,
        submittedAt: updatedRequest[0].submitted_at,
        updatedAt: updatedRequest[0].updated_at,
        approverId: updatedRequest[0].approver_id,
        approverName: updatedRequest[0].approver_name,
        approverComment: updatedRequest[0].approver_comment
      }

      // Update the local state
      setOvertimeRequests(prev => 
        prev.map(req => req.id === requestId ? mappedRequest : req)
      )

      toast.success("Request rejected successfully")
      return true
    } catch (error) {
      console.error('Error rejecting request:', error)
      toast.error('Failed to reject request')
      return false
    }
  }, [user, setOvertimeRequests])

  // VP approval handler
  const approveOvertimeRequestAsVP = useCallback(async (requestId: string, comment: string): Promise<boolean> => {
    try {
      if (!user) {
        console.error("Cannot approve VP request: User not logged in")
        toast.error("You must be logged in to approve requests")
        return false
      }
      
      if (user.role !== 'super_admin') {
        console.error("Unauthorized VP approval attempt:", user.role)
        toast.error("Unauthorized", {
          description: "Only Super Admin users can approve these requests"
        })
        return false
      }

      console.log("Approving overtime request as VP:", requestId)
      setOvertimeRequests(prev => 
        prev.map(req => 
          req.id === requestId
            ? {
                ...req,
                status: 'approved',
                updatedAt: new Date().toISOString(),
                vpApproverId: user.id,
                vpApproverName: user.name,
                vpApproverComment: comment
              }
            : req
        )
      )
      
      console.log(`VP request ${requestId} approved successfully`)
      toast.success("Request approved", {
        description: "The overtime request exceeding 104 hours has been approved"
      })
      
      return true
    } catch (error) {
      console.error('Error approving VP request:', error)
      toast.error("Approval failed", {
        description: "There was an error approving the request"
      })
      return false
    }
  }, [user, setOvertimeRequests])

  return {
    approveOvertimeRequest,
    rejectOvertimeRequest,
    approveOvertimeRequestAsVP
  }
}


import { User, OvertimeRequest } from '@/types'
import { updateRequestStatus } from '@/services/overtimeService'
import { toast } from 'sonner'

export function useApprovalHandlers(
  user: User | null,
  setOvertimeRequests: (requests: OvertimeRequest[]) => void
) {
  const approveOvertimeRequest = async (requestId: string, comment: string) => {
    if (!user) {
      toast.error('You must be logged in to approve requests')
      return false
    }
    
    try {
      const success = await updateRequestStatus(
        requestId,
        'approved',
        user.id,
        user.name,
        comment
      )
      
      if (success) {
        // Update local state with type-safe approach
        setOvertimeRequests((prev: OvertimeRequest[]) => 
          prev.map((req: OvertimeRequest) => 
            req.id === requestId 
              ? { ...req, status: 'approved', approverComment: comment } as OvertimeRequest
              : req
          )
        )
        
        toast.success('Request approved successfully')
        return true
      }
      
      return false
    } catch (error) {
      console.error('Error approving request:', error)
      toast.error('Failed to approve request')
      return false
    }
  }
  
  const rejectOvertimeRequest = async (requestId: string, comment: string) => {
    if (!user) {
      toast.error('You must be logged in to reject requests')
      return false
    }
    
    try {
      const success = await updateRequestStatus(
        requestId,
        'rejected',
        user.id,
        user.name,
        comment
      )
      
      if (success) {
        // Update local state with type-safe approach
        setOvertimeRequests((prev: OvertimeRequest[]) => 
          prev.map((req: OvertimeRequest) => 
            req.id === requestId 
              ? { ...req, status: 'rejected', approverComment: comment } as OvertimeRequest
              : req
          )
        )
        
        toast.success('Request rejected successfully')
        return true
      }
      
      return false
    } catch (error) {
      console.error('Error rejecting request:', error)
      toast.error('Failed to reject request')
      return false
    }
  }
  
  const approveOvertimeRequestAsVP = async (requestId: string, comment: string) => {
    if (!user || !['super_admin', 'plant_manager'].includes(user.role)) {
      toast.error('You do not have permission to approve as VP')
      return false
    }
    
    try {
      const success = await updateRequestStatus(
        requestId,
        'approved',
        user.id,
        user.name,
        comment + ' (VP Approval)'
      )
      
      if (success) {
        // Update local state with type-safe approach
        setOvertimeRequests((prev: OvertimeRequest[]) => 
          prev.map((req: OvertimeRequest) => 
            req.id === requestId 
              ? { 
                  ...req, 
                  status: 'approved', 
                  approverComment: comment + ' (VP Approval)',
                  vpApprovalRequired: false 
                } as OvertimeRequest
              : req
          )
        )
        
        toast.success('Request approved as VP successfully')
        return true
      }
      
      return false
    } catch (error) {
      console.error('Error approving request as VP:', error)
      toast.error('Failed to approve request as VP')
      return false
    }
  }
  
  return {
    approveOvertimeRequest,
    rejectOvertimeRequest,
    approveOvertimeRequestAsVP
  }
}

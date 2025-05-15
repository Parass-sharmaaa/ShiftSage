import { OvertimeRequest, OvertimeStatus, User } from '@/types'
import { toast } from "sonner"
import logger from '@/lib/logger';
import { checkEmployeeOvertimeEligibility } from './eligibilityUtils'

export const handleSubmitOvertimeRequest = async (
  user: User | null,
  overtimeRequests: OvertimeRequest[],
  setOvertimeRequests: React.Dispatch<React.SetStateAction<OvertimeRequest[]>>,
  request: Omit<OvertimeRequest, 'id' | 'employeeId' | 'employeeName' | 'status' | 'submittedAt'>
): Promise<boolean> => {
  try {
    if (!user) {
      logger.error("Cannot submit request: User not logged in")
      toast.error("You must be logged in to submit requests")
      return false
    }

    logger.info("Submitting overtime request for user:", { userId: user.id })
    const newRequest: OvertimeRequest = {
      id: `${Date.now()}`,
      employeeId: user.id,
      employeeName: user.name,
      status: 'pending',
      submittedAt: new Date().toISOString(),
      ...request
    }
    
    setOvertimeRequests(prev => [newRequest, ...prev])
    logger.info("Request submitted successfully:", { requestId: newRequest.id })
    
    toast.success("Request submitted", {
      description: "Your overtime request has been submitted successfully"
    })
    
    return true
  } catch (error) {
    logger.error('Error submitting overtime request:', error)
    toast.error("Submission failed", {
      description: "There was an error submitting your request"
    })
    return false
  }
}

export const handleUpdateRequestStatus = async (
  user: User | null, 
  setOvertimeRequests: React.Dispatch<React.SetStateAction<OvertimeRequest[]>>,
  requestId: string, 
  status: OvertimeStatus, 
  comment: string
): Promise<boolean> => {
  try {
    if (!user) {
      logger.error("Cannot update request: User not logged in")
      toast.error("You must be logged in to update requests")
      return false
    }

    logger.info("Updating request status:", { requestId, status })
    setOvertimeRequests(prev => 
      prev.map(req => 
        req.id === requestId
          ? {
              ...req,
              status,
              updatedAt: new Date().toISOString(),
              approverId: user.id,
              approverName: user.name,
              approverComment: comment
            }
          : req
      )
    )
    
    const action = status === 'approved' ? 'approved' : 'rejected'
    logger.info(`Request ${requestId} ${action} successfully`)
    
    toast.success(`Request ${action}`, {
      description: `The overtime request has been ${action} successfully`
    })
    
    return true
  } catch (error) {
    logger.error('Error updating request status:', error)
    toast.error("Update failed", {
      description: "There was an error updating the request"
    })
    return false
  }
}

export const submitDepartmentOvertimeRequest = async (
  user: User | null,
  employees: User[],
  overtimeRequests: OvertimeRequest[],
  setOvertimeRequests: React.Dispatch<React.SetStateAction<OvertimeRequest[]>>,
  requests: Array<Omit<OvertimeRequest, 'id' | 'status' | 'submittedAt' | 'submittedById' | 'submittedByName'>>
): Promise<boolean> => {
  try {
    if (!user) {
      logger.error("Cannot submit department requests: User not logged in")
      toast.error("You must be logged in to submit department requests")
      return false
    }

    logger.info("Submitting department overtime requests:", { count: requests.length })
    const newRequestPromises = requests.map(async request => {
      try {
        const employee = employees.find(emp => emp.id === request.employeeId)
        
        const eligibility = await checkEmployeeOvertimeEligibility(
          employee, 
          request.employeeId, 
          request.hours, 
          overtimeRequests
        )
        
        // Check if eligible
        if (!eligibility.eligible) {
          logger.error(`Employee ${request.employeeId} not eligible for overtime: ${eligibility.reason}`)
          toast.warning(`Employee ${request.employeeName} not eligible for overtime: ${eligibility.reason}`)
          return null
        }
        
        const status = eligibility.requiresVPApproval ? 'pending_vp_approval' : 'pending'
        
        // Get worker type safely
        const workerTypeValue = (employee?.workerType || 'local')
        
        return {
          id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          status,
          submittedAt: new Date().toISOString(),
          submittedById: user.id,
          submittedByName: user.name,
          employeeName: employee?.name || 'Unknown Employee',
          vpApprovalRequired: eligibility.requiresVPApproval || false,
          workerType: workerTypeValue,
          ...request
        } as OvertimeRequest
      } catch (error) {
        logger.error('Error processing request item:', error)
        throw error
      }
    })
    
    const newRequests = (await Promise.all(newRequestPromises)).filter(Boolean) as OvertimeRequest[]
    
    if (newRequests.length === 0) {
      logger.error("No valid overtime requests to submit")
      return false
    }
    
    setOvertimeRequests(prev => [...newRequests, ...prev])
    logger.info("Department requests submitted successfully:", { count: newRequests.length })
    
    toast.success("Requests submitted", {
      description: `${newRequests.length} overtime requests have been submitted`
    })
    
    return true
  } catch (error) {
    logger.error('Error submitting department overtime requests:', error)
    toast.error("Submission failed", {
      description: "There was an error submitting the requests"
    })
    return false
  }
}

export const approveOvertimeRequestAsVP = async (
  user: User | null,
  setOvertimeRequests: React.Dispatch<React.SetStateAction<OvertimeRequest[]>>,
  requestId: string, 
  comment: string
): Promise<boolean> => {
  try {
    if (!user) {
      logger.error("Cannot approve VP request: User not logged in")
      toast.error("You must be logged in to approve requests")
      return false
    }
    
    if (user.role !== 'super_admin') {
      logger.error("Unauthorized VP approval attempt:", { role: user.role })
      toast.error("Unauthorized", {
        description: "Only Super Admin users can approve these requests"
      })
      return false
    }

    logger.info("Approving overtime request as VP:", { requestId })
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
    
    logger.info(`VP request ${requestId} approved successfully`)
    toast.success("Request approved", {
      description: "The overtime request exceeding 104 hours has been approved"
    })
    
    return true
  } catch (error) {
    logger.error('Error approving VP request:', error)
    toast.error("Approval failed", {
      description: "There was an error approving the request"
    })
    return false
  }
}

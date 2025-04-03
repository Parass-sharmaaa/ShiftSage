
import { OvertimeRequest, OvertimeStatus, User, WorkerType } from '@/types'
import { toast } from "sonner"
import { checkEmployeeOvertimeEligibility } from './eligibilityUtils'

export const handleSubmitOvertimeRequest = async (
  user: User | null,
  overtimeRequests: OvertimeRequest[],
  setOvertimeRequests: React.Dispatch<React.SetStateAction<OvertimeRequest[]>>,
  request: Omit<OvertimeRequest, 'id' | 'employeeId' | 'employeeName' | 'status' | 'submittedAt'>
): Promise<boolean> => {
  if (!user) return false

  try {
    const newRequest: OvertimeRequest = {
      id: `${Date.now()}`,
      employeeId: user.id,
      employeeName: user.name,
      status: 'pending',
      submittedAt: new Date().toISOString(),
      ...request
    }
    
    setOvertimeRequests(prev => [newRequest, ...prev])
    
    toast.success("Request submitted", {
      description: "Your overtime request has been submitted successfully"
    })
    
    return true
  } catch (error) {
    console.error('Error:', error)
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
  if (!user) return false

  try {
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
    
    toast.success(`Request ${action}`, {
      description: `The overtime request has been ${action} successfully`
    })
    
    return true
  } catch (error) {
    console.error('Error:', error)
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
  if (!user) return false;

  try {
    const newRequests = requests.map(request => {
      const employee = employees.find(emp => emp.id === request.employeeId);
      
      const eligibility = checkEmployeeOvertimeEligibility(
        employee, 
        request.employeeId, 
        request.hours, 
        overtimeRequests
      );
      const status = eligibility.requiresVPApproval ? 'pending_vp_approval' : 'pending';
      
      // Safe type casting for workerType
      const workerTypeValue = (employee?.workerType || 'local') as WorkerType;
      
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
      } as OvertimeRequest;
    });
    
    setOvertimeRequests(prev => [...newRequests, ...prev]);
    
    toast.success("Requests submitted", {
      description: `${newRequests.length} overtime requests have been submitted`
    });
    
    return true;
  } catch (error) {
    console.error('Error:', error);
    toast.error("Submission failed", {
      description: "There was an error submitting the requests"
    });
    return false;
  }
};

export const approveOvertimeRequestAsVP = async (
  user: User | null,
  setOvertimeRequests: React.Dispatch<React.SetStateAction<OvertimeRequest[]>>,
  requestId: string, 
  comment: string
): Promise<boolean> => {
  if (!user) return false;
  if (user.role !== 'super_admin') {
    toast.error("Unauthorized", {
      description: "Only Super Admin users can approve these requests"
    });
    return false;
  }

  try {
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
    );
    
    toast.success("Request approved", {
      description: "The overtime request exceeding 104 hours has been approved"
    });
    
    return true;
  } catch (error) {
    console.error('Error:', error);
    toast.error("Approval failed", {
      description: "There was an error approving the request"
    });
    return false;
  }
};

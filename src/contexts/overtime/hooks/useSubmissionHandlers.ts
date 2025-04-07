
import { User, OvertimeRequest } from '@/types'
import { submitOvertimeRequest as apiSubmitRequest } from '@/services/overtimeService'
import { toast } from 'sonner'

export function useSubmissionHandlers(
  user: User | null,
  employees: User[],
  overtimeRequests: OvertimeRequest[],
  setOvertimeRequests: (requests: OvertimeRequest[]) => void
) {
  const submitOvertimeRequest = async (employeeId: string, request: any) => {
    if (!user) {
      toast.error('You must be logged in to submit requests')
      return false
    }
    
    try {
      // Find employee by ID
      const employee = employees.find(emp => emp.id === employeeId)
      if (!employee) {
        toast.error('Employee not found')
        return false
      }
      
      // Submit request to API
      const data = await apiSubmitRequest(
        employeeId,
        employee.name,
        {
          department: employee.department,
          date: request.date,
          hours: request.hours,
          startTime: request.startTime,
          endTime: request.endTime,
          justification: request.justification
        }
      )
      
      if (data) {
        // Update local state with the new request
        const newRequest: OvertimeRequest = {
          id: data[0].id,
          employeeId,
          employeeName: employee.name,
          department: employee.department || '',
          date: request.date,
          hours: request.hours,
          startTime: request.startTime,
          endTime: request.endTime,
          justification: request.justification,
          status: 'pending',
          submittedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
        
        setOvertimeRequests((prev: OvertimeRequest[]) => [...prev, newRequest])
        toast.success('Request submitted successfully')
        return true
      }
      
      return false
    } catch (error) {
      console.error('Error submitting request:', error)
      toast.error('Failed to submit request')
      return false
    }
  }
  
  const submitDepartmentOvertimeRequest = async (employeeId: string, request: any) => {
    if (!user || user.role !== 'department_head') {
      toast.error('You must be a department head to submit department requests')
      return false
    }
    
    return submitOvertimeRequest(employeeId, request)
  }
  
  const uploadWorkerTypeMetadata = async (data: any) => {
    if (!user || !['super_admin', 'app_owner'].includes(user.role)) {
      toast.error('You do not have permission to upload metadata')
      return false
    }
    
    // This would be implemented with an actual API call
    try {
      toast.success('Metadata uploaded successfully')
      return true
    } catch (error) {
      console.error('Error uploading metadata:', error)
      toast.error('Failed to upload metadata')
      return false
    }
  }
  
  return {
    submitOvertimeRequest,
    submitDepartmentOvertimeRequest,
    uploadWorkerTypeMetadata
  }
}

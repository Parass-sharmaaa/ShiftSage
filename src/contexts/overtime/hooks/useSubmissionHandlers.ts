
import { useState } from 'react'
import { toast } from 'sonner'
import { User, OvertimeRequest } from '@/types'
import { supabase } from '@/integrations/supabase/client'
import { v4 as uuidv4 } from 'uuid'

type SetOvertimeRequestsAction = React.Dispatch<React.SetStateAction<OvertimeRequest[]>>

export function useSubmissionHandlers(
  user: User | null,
  employees: User[],
  overtimeRequests: OvertimeRequest[],
  setOvertimeRequests: SetOvertimeRequestsAction
) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isUploading, setIsUploading] = useState(false)

  const submitOvertimeRequest = async (
    employeeId: string,
    requestData: any
  ): Promise<boolean> => {
    if (!user) {
      toast.error('You must be logged in to submit a request')
      return false
    }
    
    try {
      setIsSubmitting(true)
      
      const employee = employees.find(e => e.id === employeeId)
      if (!employee) {
        toast.error('Employee not found')
        return false
      }
      
      const newRequest = {
        id: uuidv4(),
        employee_id: employeeId,
        employee_name: employee.name,
        department: employee.department || 'Uncategorized',
        date: requestData.date,
        hours: parseFloat(requestData.hours),
        start_time: requestData.startTime,
        end_time: requestData.endTime,
        justification: requestData.justification,
        status: 'pending',
        submitted_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        vp_approval_required: requestData.vpApprovalRequired || false,
      }
      
      // Insert the request into Supabase
      const { error } = await supabase
        .from('overtime_requests')
        .insert(newRequest)
      
      if (error) throw error
      
      // Update the requests in state
      setOvertimeRequests((prev: OvertimeRequest[]) => {
        return [...prev, {
          id: newRequest.id,
          employeeId: newRequest.employee_id,
          employeeName: newRequest.employee_name,
          department: newRequest.department,
          date: newRequest.date,
          hours: newRequest.hours,
          startTime: newRequest.start_time,
          endTime: newRequest.end_time,
          justification: newRequest.justification,
          status: 'pending',
          submittedAt: newRequest.submitted_at,
          updatedAt: newRequest.updated_at,
          vpApprovalRequired: newRequest.vp_approval_required
        }]
      })
      
      toast.success('Overtime request submitted')
      return true
    } catch (error: any) {
      console.error('Error submitting overtime request:', error.message)
      toast.error('Failed to submit overtime request')
      return false
    } finally {
      setIsSubmitting(false)
    }
  }

  const submitDepartmentOvertimeRequest = async (
    employeeId: string,
    requestData: any
  ): Promise<boolean> => {
    if (!user || user.role !== 'department_head') {
      toast.error('Only department heads can submit requests for other employees')
      return false
    }
    
    // Otherwise, use the same logic as the regular submitOvertimeRequest
    // but add the submittedById field
    try {
      setIsSubmitting(true)
      
      const employee = employees.find(e => e.id === employeeId)
      if (!employee) {
        toast.error('Employee not found')
        return false
      }
      
      const newRequest = {
        id: uuidv4(),
        employee_id: employeeId,
        employee_name: employee.name,
        department: employee.department || 'Uncategorized',
        date: requestData.date,
        hours: parseFloat(requestData.hours),
        start_time: requestData.startTime,
        end_time: requestData.endTime,
        justification: requestData.justification,
        status: 'pending',
        submitted_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        submitted_by_id: user.id,
        vp_approval_required: requestData.vpApprovalRequired || false,
      }
      
      // Insert the request into Supabase
      const { error } = await supabase
        .from('overtime_requests')
        .insert(newRequest)
      
      if (error) throw error
      
      // Update the requests in state
      setOvertimeRequests((prev: OvertimeRequest[]) => {
        return [...prev, {
          id: newRequest.id,
          employeeId: newRequest.employee_id,
          employeeName: newRequest.employee_name,
          department: newRequest.department,
          date: newRequest.date,
          hours: newRequest.hours,
          startTime: newRequest.start_time,
          endTime: newRequest.end_time,
          justification: newRequest.justification,
          status: 'pending',
          submittedAt: newRequest.submitted_at,
          updatedAt: newRequest.updated_at,
          submittedById: newRequest.submitted_by_id,
          vpApprovalRequired: newRequest.vp_approval_required
        }]
      })
      
      toast.success('Department overtime request submitted')
      return true
    } catch (error: any) {
      console.error('Error submitting department overtime request:', error.message)
      toast.error('Failed to submit department overtime request')
      return false
    } finally {
      setIsSubmitting(false)
    }
  }

  const uploadWorkerTypeMetadata = async (data: any): Promise<boolean> => {
    try {
      setIsUploading(true)
      
      // Here we would implement the logic to upload worker type metadata
      // For now we'll just return true after a delay to simulate an upload
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      toast.success('Worker type metadata uploaded')
      return true
    } catch (error: any) {
      console.error('Error uploading worker type metadata:', error.message)
      toast.error('Failed to upload worker type metadata')
      return false
    } finally {
      setIsUploading(false)
    }
  }

  return {
    submitOvertimeRequest,
    submitDepartmentOvertimeRequest,
    uploadWorkerTypeMetadata,
    isSubmitting,
    isUploading
  }
}

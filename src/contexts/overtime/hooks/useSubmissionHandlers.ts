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
      
      const newRequest: OvertimeRequest = {
        id: uuidv4(),
        employee_id: employeeId,
        employee_name: employee.name || 'Unknown',
        employeeId: employeeId,
        employeeName: employee.name || 'Unknown',
        department: employee.department || 'Uncategorized',
        date: requestData.date,
        hours: parseFloat(requestData.hours),
        start_time: requestData.startTime,
        startTime: requestData.startTime,
        end_time: requestData.endTime,
        endTime: requestData.endTime,
        justification: requestData.justification,
        status: 'pending',
        submitted_at: new Date().toISOString(),
        submittedAt: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        vp_approval_required: requestData.vpApprovalRequired || false,
        vpApprovalRequired: requestData.vpApprovalRequired || false,
        approver_id: null,
        approver_name: null,
        approver_comment: null
      }
      
      const { error } = await supabase
        .from('overtime_requests')
        .insert({
          id: newRequest.id,
          employee_id: newRequest.employee_id,
          employee_name: newRequest.employee_name,
          department: newRequest.department,
          date: newRequest.date,
          hours: newRequest.hours,
          start_time: newRequest.start_time,
          end_time: newRequest.end_time,
          justification: newRequest.justification,
          status: newRequest.status,
          submitted_at: newRequest.submitted_at,
          updated_at: newRequest.updated_at,
          vp_approval_required: newRequest.vp_approval_required
        })
      
      if (error) throw error
      
      setOvertimeRequests(prev => [...prev, newRequest])
      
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
    
    try {
      setIsSubmitting(true)
      
      const employee = employees.find(e => e.id === employeeId)
      if (!employee) {
        toast.error('Employee not found')
        return false
      }
      
      const newRequest: OvertimeRequest = {
        id: uuidv4(),
        employee_id: employeeId,
        employee_name: employee.name || 'Unknown',
        employeeId: employeeId,
        employeeName: employee.name || 'Unknown',
        department: employee.department || 'Uncategorized',
        date: requestData.date,
        hours: parseFloat(requestData.hours),
        start_time: requestData.startTime,
        startTime: requestData.startTime,
        end_time: requestData.endTime,
        endTime: requestData.endTime,
        justification: requestData.justification,
        status: 'pending',
        submitted_at: new Date().toISOString(),
        submittedAt: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        vp_approval_required: requestData.vpApprovalRequired || false,
        vpApprovalRequired: requestData.vpApprovalRequired || false,
        submittedById: user.id,
        approver_id: null,
        approver_name: null,
        approver_comment: null
      }
      
      const { error } = await supabase
        .from('overtime_requests')
        .insert({
          id: newRequest.id,
          employee_id: newRequest.employee_id,
          employee_name: newRequest.employee_name,
          department: newRequest.department,
          date: newRequest.date,
          hours: newRequest.hours,
          start_time: newRequest.start_time,
          end_time: newRequest.end_time,
          justification: newRequest.justification,
          status: newRequest.status,
          submitted_at: newRequest.submitted_at,
          updated_at: newRequest.updated_at,
          vp_approval_required: newRequest.vp_approval_required,
          submitted_by_id: user.id
        })
      
      if (error) throw error
      
      setOvertimeRequests(prev => [...prev, newRequest])
      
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

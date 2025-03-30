
import { supabase } from "@/integrations/supabase/client"
import { OvertimeRequest, OvertimeStatus } from "@/types"

// Function to fetch overtime requests from Supabase
export const fetchOvertimeRequests = async () => {
  const { data, error } = await supabase
    .from('overtime_requests')
    .select('*')
  
  if (error) {
    console.error('Error fetching overtime requests:', error)
    throw error
  }
  
  if (data) {
    return data.map(item => ({
      id: item.id,
      employeeId: item.employee_id,
      employeeName: item.employee_name,
      department: item.department,
      date: item.date,
      hours: item.hours,
      startTime: item.start_time,
      endTime: item.end_time,
      justification: item.justification,
      status: item.status as OvertimeStatus,
      submittedAt: item.submitted_at,
      updatedAt: item.updated_at,
      approverId: item.approver_id,
      approverName: item.approver_name,
      approverComment: item.approver_comment
    }))
  }
  
  return []
}

// Function to submit a new overtime request
export const submitOvertimeRequest = async (
  userId: string,
  userName: string,
  request: {
    department: string,
    date: string,
    hours: number,
    startTime: string,
    endTime: string,
    justification: string
  }
) => {
  const { data, error } = await supabase
    .from('overtime_requests')
    .insert({
      employee_id: userId,
      employee_name: userName,
      department: request.department,
      date: request.date,
      hours: request.hours,
      start_time: request.startTime,
      end_time: request.endTime,
      justification: request.justification,
      status: 'pending'
    })
    .select()
  
  if (error) {
    console.error('Error submitting request:', error)
    throw error
  }
  
  return data
}

// Function to update request status
export const updateRequestStatus = async (
  requestId: string, 
  status: OvertimeStatus, 
  userId: string,
  userName: string,
  comment: string
) => {
  const { error } = await supabase
    .from('overtime_requests')
    .update({
      status,
      updated_at: new Date().toISOString(),
      approver_id: userId,
      approver_name: userName,
      approver_comment: comment
    })
    .eq('id', requestId)
  
  if (error) {
    console.error(`Error ${status} request:`, error)
    throw error
  }
  
  return true
}

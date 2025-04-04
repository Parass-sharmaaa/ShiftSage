
import { supabase } from "@/integrations/supabase/client"
import { OvertimeRequest, OvertimeStatus } from "@/types"
import { toast } from "sonner"

// Cache for overtime requests
let requestsCache: OvertimeRequest[] | null = null;
let lastFetchTime: number | null = null;
const CACHE_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes

// Function to fetch overtime requests from Supabase with caching
export const fetchOvertimeRequests = async () => {
  try {
    // Return cached data if available and not expired
    const now = Date.now();
    if (requestsCache && lastFetchTime && now - lastFetchTime < CACHE_EXPIRY_MS) {
      console.log("Using cached overtime requests");
      return requestsCache;
    }
    
    console.log("Fetching overtime requests...")
    const { data, error } = await supabase
      .from('overtime_requests')
      .select('*')
    
    if (error) {
      console.error('Error fetching overtime requests:', error)
      toast.error('Failed to load overtime requests', {
        description: error.message || 'Please try again or contact support',
      })
      return []
    }
    
    if (data) {
      console.log("Successfully fetched overtime requests:", data.length)
      
      // Transform and cache the data
      const transformedData = data.map(item => ({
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
      }));
      
      requestsCache = transformedData;
      lastFetchTime = now;
      
      return transformedData;
    }
    
    return []
  } catch (error) {
    console.error('Unexpected error fetching overtime requests:', error)
    toast.error('Failed to load overtime requests', {
      description: 'Please try again or contact support',
    })
    return []
  }
}

// Function to invalidate cache
const invalidateCache = () => {
  try {
    console.log("Invalidating overtime requests cache")
    requestsCache = null;
    lastFetchTime = null;
  } catch (error) {
    console.error("Error invalidating cache:", error)
  }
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
  try {
    console.log("Submitting overtime request:", { userId, userName, request })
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
      toast.error('Failed to submit request', {
        description: error.message || 'Please try again',
      })
      throw error
    }
    
    // Invalidate cache after successful submission
    invalidateCache();
    console.log("Request submitted successfully:", data)
    
    return data
  } catch (error) {
    console.error('Unexpected error submitting request:', error)
    toast.error('Failed to submit request', {
      description: 'Please try again or contact support',
    })
    throw error
  }
}

// Function to update request status
export const updateRequestStatus = async (
  requestId: string, 
  status: OvertimeStatus, 
  userId: string,
  userName: string,
  comment: string
) => {
  try {
    console.log(`Updating request ${requestId} to status ${status}`)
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
      toast.error(`Failed to ${status} request`, {
        description: error.message || 'Please try again',
      })
      throw error
    }
    
    // Invalidate cache after successful update
    invalidateCache();
    console.log("Request updated successfully")
    
    return true
  } catch (error) {
    console.error(`Unexpected error ${status} request:`, error)
    toast.error(`Failed to ${status} request`, {
      description: 'Please try again or contact support',
    })
    throw error
  }
}

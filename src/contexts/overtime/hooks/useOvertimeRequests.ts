
import { OvertimeRequest } from "@/types"
import { toast } from "sonner"
import { supabase } from "@/integrations/supabase/client"

/**
 * Hook for overtime request submission functionality
 */
export const useOvertimeRequests = (
  user: any, 
  setOvertimeRequests: React.Dispatch<React.SetStateAction<OvertimeRequest[]>>,
  setLoading: React.Dispatch<React.SetStateAction<boolean>>,
  setError: React.Dispatch<React.SetStateAction<string | null>>
) => {
  
  const submitOvertimeRequest = async (employeeId: string, request: any): Promise<boolean> => {
    setLoading(true)
    setError(null)
    
    try {
      if (!user?.id) {
        setError("User ID is missing")
        return false
      }
      
      // Get company settings for max overtime
      const { data: settingsData, error: settingsError } = await supabase
        .from('company_settings')
        .select('max_overtime_hours')
        .limit(1)
        .maybeSingle()
      
      if (settingsError) {
        console.error("Error fetching company settings:", settingsError)
      }
      
      // Use the company setting if available, otherwise fall back to default
      const maxOvertime = settingsData?.max_overtime_hours || 104
      console.log("Max overtime hours from settings:", maxOvertime)
      
      // Check if this request requires VP approval
      let vpApprovalRequired = false
      
      // Get approved requests for this employee in the current month
      const now = new Date()
      const currentMonth = now.getMonth()
      const currentYear = now.getFullYear()
      
      const { data: approvedRequests, error: requestsError } = await supabase
        .from('overtime_requests')
        .select('hours, date')
        .eq('employee_id', employeeId)
        .eq('status', 'approved')
      
      if (!requestsError && approvedRequests) {
        // Calculate total hours for this month
        const monthlyHours = approvedRequests.reduce((total, req) => {
          const reqDate = new Date(req.date)
          if (reqDate.getMonth() === currentMonth && reqDate.getFullYear() === currentYear) {
            return total + req.hours
          }
          return total
        }, 0)
        
        console.log(`Current monthly hours: ${monthlyHours}, requested hours: ${request.hours}, max allowed: ${maxOvertime}`)
        
        // Check if this request would exceed the max overtime
        vpApprovalRequired = (monthlyHours + request.hours) > maxOvertime
      }
      
      const requestData = {
        employee_id: employeeId,
        employee_name: user.name || 'Unknown',
        department: user.department || 'Unknown',
        date: request.date,
        hours: request.hours,
        start_time: request.startTime,
        end_time: request.endTime,
        justification: request.justification,
        status: 'pending',
        submitted_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        vp_approval_required: vpApprovalRequired
      }
      
      const { data, error } = await supabase
        .from('overtime_requests')
        .insert(requestData)
        .select()
      
      if (error) throw error
      
      if (data && data.length > 0) {
        const newRequest = {
          ...data[0],
          employeeId: data[0].employee_id,
          employeeName: data[0].employee_name,
          startTime: data[0].start_time,
          endTime: data[0].end_time,
          submittedAt: data[0].submitted_at,
          updatedAt: data[0].updated_at,
          vpApprovalRequired: data[0].vp_approval_required
        }
        
        setOvertimeRequests(prevRequests => [newRequest, ...prevRequests])
      }
      
      toast.success("Request submitted successfully!")
      return true
      
    } catch (err) {
      console.error("Error submitting overtime request:", err)
      setError("Failed to submit overtime request")
      return false
    } finally {
      setLoading(false)
    }
  }
  
  const checkEmployeeOvertimeEligibility = async (employeeId: string, hours: number) => {
    try {
      const { data: settingsData } = await supabase
        .from('company_settings')
        .select('max_overtime_hours')
        .limit(1)
        .maybeSingle()
      
      const maxOvertime = settingsData?.max_overtime_hours || 104
      console.log("Max overtime hours for eligibility check:", maxOvertime)
      
      // Get approved requests for this employee in the current month
      const now = new Date()
      const currentMonth = now.getMonth()
      const currentYear = now.getFullYear()
      
      const { data: approvedRequests } = await supabase
        .from('overtime_requests')
        .select('hours, date')
        .eq('employee_id', employeeId)
        .eq('status', 'approved')
      
      if (approvedRequests) {
        // Calculate total hours for this month
        const monthlyHours = approvedRequests.reduce((total, req) => {
          const reqDate = new Date(req.date)
          if (reqDate.getMonth() === currentMonth && reqDate.getFullYear() === currentYear) {
            return total + req.hours
          }
          return total
        }, 0)
        
        console.log(`Eligibility check - Current monthly: ${monthlyHours}, requested: ${hours}, max: ${maxOvertime}`)
        
        // Check if this request would exceed the max overtime
        return { 
          requiresVPApproval: (monthlyHours + hours) > maxOvertime,
          currentMonthlyHours: monthlyHours,
          maxAllowedHours: maxOvertime
        }
      }
      
      // If no approvedRequests data, use a simpler check
      return { requiresVPApproval: hours > maxOvertime / 2 };
    } catch (error) {
      console.error("Error checking overtime eligibility:", error)
      return { requiresVPApproval: hours > 20 };
    }
  }
  
  return {
    submitOvertimeRequest,
    checkEmployeeOvertimeEligibility,
  }
}

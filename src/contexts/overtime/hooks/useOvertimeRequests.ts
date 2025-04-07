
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
      
      console.log("DEBUG: Submitting overtime request with user:", {
        userId: user.id,
        companyId: user.companyId,
        email: user.email,
        employeeId
      })
      
      // Get company settings for max overtime - try to use user.companyId if available
      let settingsQueryBuilder = supabase
        .from('company_settings')
        .select('max_overtime_hours')
        
      // If we have company ID, add that to the query
      if (user.companyId) {
        const { data: companyData } = await supabase
          .from('companies')
          .select('name')
          .eq('id', user.companyId)
          .maybeSingle()
        
        if (companyData?.name) {
          settingsQueryBuilder = settingsQueryBuilder.eq('company_name', companyData.name)
        }
      }
      
      const { data: settingsData, error: settingsError } = await settingsQueryBuilder
        .limit(1)
        .maybeSingle()
      
      console.log("DEBUG: Company settings query result:", { settingsData, settingsError })
      
      if (settingsError) {
        console.error("DEBUG: Error fetching company settings:", settingsError)
        setError("Could not fetch overtime limits")
        return false
      }
      
      if (!settingsData) {
        console.error("DEBUG: No company settings found")
        setError("Company overtime settings not configured")
        toast.error("Company overtime settings not found")
        return false
      }
      
      const maxOvertime = settingsData.max_overtime_hours
      console.log("DEBUG: Max overtime hours from settings:", maxOvertime)
      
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
      
      console.log("DEBUG: Approved overtime requests query result:", { 
        approvedRequests, 
        requestsError,
        employeeId
      })
      
      if (requestsError) {
        console.error("DEBUG: Error fetching approved requests:", requestsError)
        setError("Could not check existing overtime hours")
        return false
      }
      
      if (!approvedRequests) {
        console.error("DEBUG: No approved requests data returned")
        setError("Could not retrieve overtime history")
        return false
      }
      
      // Calculate total hours for this month
      const monthlyHours = approvedRequests.reduce((total, req) => {
        const reqDate = new Date(req.date)
        if (reqDate.getMonth() === currentMonth && reqDate.getFullYear() === currentYear) {
          return total + req.hours
        }
        return total
      }, 0)
      
      console.log(`DEBUG: Current monthly hours: ${monthlyHours}, requested hours: ${request.hours}, max allowed: ${maxOvertime}`)
      
      // Check if this request would exceed the max overtime
      vpApprovalRequired = (monthlyHours + request.hours) > maxOvertime
      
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
      
      console.log("DEBUG: Submitting overtime request:", requestData)
      
      const { data, error } = await supabase
        .from('overtime_requests')
        .insert(requestData)
        .select()
      
      console.log("DEBUG: Insert result:", { data, error })
      
      if (error) {
        console.error("DEBUG: Error submitting request:", error)
        setError(`Failed to submit request: ${error.message}`)
        return false
      }
      
      if (!data || data.length === 0) {
        console.error("DEBUG: No data returned after submission")
        setError("No data returned after submission")
        return false
      }
      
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
      toast.success("Request submitted successfully!")
      return true
      
    } catch (err: any) {
      console.error("DEBUG: Error submitting overtime request:", err)
      setError(`Failed to submit overtime request: ${err.message}`)
      return false
    } finally {
      setLoading(false)
    }
  }
  
  const checkEmployeeOvertimeEligibility = async (employeeId: string, hours: number) => {
    try {
      console.log("DEBUG: Checking employee overtime eligibility for employeeId:", employeeId)
      
      // Get company settings - try to use user.companyId if available
      let settingsQueryBuilder = supabase
        .from('company_settings')
        .select('max_overtime_hours')
        
      // If we have company ID, add that to the query
      if (user && user.companyId) {
        const { data: companyData } = await supabase
          .from('companies')
          .select('name')
          .eq('id', user.companyId)
          .maybeSingle()
        
        if (companyData?.name) {
          settingsQueryBuilder = settingsQueryBuilder.eq('company_name', companyData.name)
          console.log("DEBUG: Filtering company settings by company name:", companyData.name)
        }
      }
      
      const { data: settingsData, error: settingsError } = await settingsQueryBuilder
        .limit(1)
        .maybeSingle()
      
      console.log("DEBUG: Company settings for eligibility check:", { settingsData, settingsError })
      
      if (settingsError) {
        console.error("DEBUG: Error fetching company settings:", settingsError)
        throw new Error("Could not fetch overtime limits")
      }
      
      if (!settingsData) {
        console.error("DEBUG: No company settings found")
        throw new Error("Company overtime settings not configured")
      }
      
      const maxOvertime = settingsData.max_overtime_hours
      console.log("DEBUG: Max overtime hours for eligibility check:", maxOvertime)
      
      // Get approved requests for this employee in the current month
      const now = new Date()
      const currentMonth = now.getMonth()
      const currentYear = now.getFullYear()
      
      const { data: approvedRequests, error: requestsError } = await supabase
        .from('overtime_requests')
        .select('hours, date')
        .eq('employee_id', employeeId)
        .eq('status', 'approved')
      
      console.log("DEBUG: Approved requests for eligibility:", { approvedRequests, requestsError })
      
      if (requestsError) {
        console.error("DEBUG: Error checking overtime history:", requestsError)
        throw new Error("Could not check existing overtime hours")
      }
      
      if (!approvedRequests) {
        return { 
          requiresVPApproval: true, // Be conservative if we can't verify
          currentMonthlyHours: 0,
          maxAllowedHours: maxOvertime
        }
      }
      
      // Calculate total hours for this month
      const monthlyHours = approvedRequests.reduce((total, req) => {
        const reqDate = new Date(req.date)
        if (reqDate.getMonth() === currentMonth && reqDate.getFullYear() === currentYear) {
          return total + req.hours
        }
        return total
      }, 0)
      
      console.log(`DEBUG: Eligibility check - Current monthly: ${monthlyHours}, requested: ${hours}, max: ${maxOvertime}`)
      
      // Check if this request would exceed the max overtime
      return { 
        requiresVPApproval: (monthlyHours + hours) > maxOvertime,
        currentMonthlyHours: monthlyHours,
        maxAllowedHours: maxOvertime
      }
    } catch (error: any) {
      console.error("DEBUG: Error checking overtime eligibility:", error)
      toast.error("Error checking overtime eligibility")
      return { 
        requiresVPApproval: true, // Conservative approach if we can't check
        error: error.message
      };
    }
  }
  
  return {
    submitOvertimeRequest,
    checkEmployeeOvertimeEligibility,
  }
}

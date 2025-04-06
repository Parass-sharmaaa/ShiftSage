
import { useCallback } from 'react'
import { OvertimeRequest, OvertimeStatus, User } from '@/types'
import { toast } from "sonner"
import { supabase } from "@/integrations/supabase/client"
import { checkEmployeeOvertimeEligibility } from '../utils/eligibilityUtils'

export function useSubmissionHandlers(
  user: User | null, 
  employees: User[],
  overtimeRequests: OvertimeRequest[],
  setOvertimeRequests: React.Dispatch<React.SetStateAction<OvertimeRequest[]>>
) {
  // Standard submission handler
  const submitOvertimeRequest = useCallback(
    async (request: Omit<OvertimeRequest, 'id' | 'employeeId' | 'employeeName' | 'status' | 'submittedAt'>): Promise<boolean> => {
      try {
        if (!user) return false

        const newRequest = {
          employee_id: user.id,
          employee_name: user.name || user.email,
          department: user.department || '',
          date: request.date,
          hours: request.hours,
          justification: request.justification,
          status: 'pending' as OvertimeStatus,
          start_time: request.startTime,
          end_time: request.endTime
        }

        const { data, error } = await supabase
          .from('overtime_requests')
          .insert(newRequest)
          .select()

        if (error) {
          throw error
        }

        // Map DB response to app model
        const mappedRequest: OvertimeRequest = {
          id: data[0].id,
          employeeId: data[0].employee_id,
          employeeName: data[0].employee_name,
          department: data[0].department,
          date: data[0].date,
          hours: data[0].hours,
          startTime: data[0].start_time,
          endTime: data[0].end_time,
          justification: data[0].justification,
          status: data[0].status as OvertimeStatus,
          submittedAt: data[0].submitted_at
        }

        // Update local state
        setOvertimeRequests(prev => [...prev, mappedRequest])
        return true
      } catch (error) {
        console.error('Error submitting request:', error)
        toast.error('Failed to submit overtime request')
        return false
      }
    }, 
    [user, setOvertimeRequests]
  )

  // Department submission handler
  const submitDepartmentOvertimeRequest = useCallback(
    async (requests: Array<Omit<OvertimeRequest, 'id' | 'status' | 'submittedAt' | 'submittedById' | 'submittedByName'>>): Promise<boolean> => {
      try {
        if (!user) {
          console.error("Cannot submit department requests: User not logged in")
          toast.error("You must be logged in to submit department requests")
          return false
        }

        console.log("Submitting department overtime requests:", requests.length)
        const newRequests = requests.map(request => {
          try {
            const employee = employees.find(emp => emp.id === request.employeeId)
            
            const eligibility = checkEmployeeOvertimeEligibility(
              employee, 
              request.employeeId, 
              request.hours, 
              overtimeRequests
            )
            
            // Check if eligible
            if (!eligibility.eligible) {
              console.warn(`Employee ${request.employeeId} not eligible for overtime: ${eligibility.reason}`)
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
            console.error('Error processing request item:', error)
            throw error
          }
        }).filter(Boolean) as OvertimeRequest[] // Filter out null values
        
        if (newRequests.length === 0) {
          console.warn("No valid overtime requests to submit")
          return false
        }
        
        // Format requests for Supabase
        const formattedRequests = newRequests.map(req => ({
          employee_id: req.employeeId,
          employee_name: req.employeeName,
          department: req.department || '',
          date: req.date,
          hours: req.hours,
          justification: req.justification,
          status: req.status as OvertimeStatus,
          start_time: req.startTime,
          end_time: req.endTime
        }))

        const { data, error } = await supabase
          .from('overtime_requests')
          .insert(formattedRequests)
          .select()

        if (error) {
          throw error
        }

        // Map DB response to app model
        const mappedRequests: OvertimeRequest[] = (data || []).map(item => ({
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
          submittedAt: item.submitted_at
        }))

        // Update local state
        setOvertimeRequests(prev => [...prev, ...mappedRequests])
        
        toast.success("Requests submitted", {
          description: `${mappedRequests.length} overtime requests have been submitted`
        })
        
        return true
      } catch (error) {
        console.error('Error submitting department overtime requests:', error)
        toast.error("Submission failed", {
          description: "There was an error submitting the requests"
        })
        return false
      }
    },
    [user, employees, overtimeRequests, setOvertimeRequests]
  )

  // Upload worker type metadata
  const uploadWorkerTypeMetadata = useCallback(async (file: File) => {
    try {
      // Process the file contents
      const reader = new FileReader();
      
      // Create a promise that resolves when the file is read
      const fileData = await new Promise<string>((resolve, reject) => {
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.onerror = (e) => reject(e);
        reader.readAsText(file);
      });
      
      // Parse CSV or other format
      const rows = fileData.split('\n').filter(row => row.trim());
      const workerTypes = rows.map(row => {
        const [name, description] = row.split(',').map(col => col.trim());
        return { name, description };
      }).filter(wt => wt.name); // Filter out invalid rows
      
      // Insert into database
      const { data, error } = await supabase
        .from('worker_types')
        .insert(workerTypes)
        .select();
        
      if (error) throw error;
      
      return {
        success: true,
        message: `Successfully processed ${data.length} worker types`,
        updatedCount: data.length
      }
    } catch (error) {
      console.error('Error uploading worker type metadata:', error);
      return {
        success: false,
        message: `Error processing worker type metadata: ${error}`,
        updatedCount: 0
      }
    }
  }, [])

  return {
    submitOvertimeRequest,
    submitDepartmentOvertimeRequest,
    uploadWorkerTypeMetadata
  }
}

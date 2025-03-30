import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react'
import { OvertimeRequest, OvertimeStatus, DashboardStats, OvertimeByDepartment, OvertimeTrend } from '@/types'
import { useAuth } from './AuthContext'
import { useToast } from "@/hooks/use-toast"
import { supabase } from "@/integrations/supabase/client"
import { toast as sonnerToast } from "sonner"
import { RealtimePostgresChangesPayload } from '@supabase/supabase-js'

interface OvertimeContextType {
  overtimeRequests: OvertimeRequest[]
  submitOvertimeRequest: (request: Omit<OvertimeRequest, 'id' | 'employeeId' | 'employeeName' | 'status' | 'submittedAt'>) => Promise<boolean>
  approveOvertimeRequest: (requestId: string, comment: string) => Promise<boolean>
  rejectOvertimeRequest: (requestId: string, comment: string) => Promise<boolean>
  getOvertimeRequestById: (requestId: string) => OvertimeRequest | undefined
  getUserRequests: () => OvertimeRequest[]
  getDepartmentRequests: () => OvertimeRequest[]
  getPendingRequests: () => OvertimeRequest[]
  getDashboardStats: () => DashboardStats
  getOvertimeByDepartment: () => OvertimeByDepartment[]
  getOvertimeTrend: () => OvertimeTrend[]
  refreshRequests: () => Promise<void>
}

const OvertimeContext = createContext<OvertimeContextType | undefined>(undefined)

export function OvertimeProvider({ children }: { children: ReactNode }) {
  const [overtimeRequests, setOvertimeRequests] = useState<OvertimeRequest[]>([])
  const { user } = useAuth()
  const { toast } = useToast()

  // Function to fetch overtime requests from Supabase
  const fetchOvertimeRequests = async () => {
    if (!user) return

    try {
      const { data, error } = await supabase
        .from('overtime_requests')
        .select('*')
      
      if (error) {
        console.error('Error fetching overtime requests:', error)
        toast({
          title: "Failed to load data",
          description: "There was an error loading your requests",
          variant: "destructive"
        })
        return
      }
      
      if (data) {
        const formattedData: OvertimeRequest[] = data.map(item => ({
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
        
        setOvertimeRequests(formattedData)
      }
    } catch (error) {
      console.error('Error:', error)
      toast({
        title: "Failed to load data",
        description: "There was an error loading your requests",
        variant: "destructive"
      })
    }
  }

  // Setup real-time subscription for overtime requests
  useEffect(() => {
    if (!user) return
    
    // Subscribe to overtime_requests table changes
    const overtimeChannel = supabase
      .channel('public:overtime_requests')
      .on('postgres_changes', {
        event: '*', // Listen for all events (INSERT, UPDATE, DELETE)
        schema: 'public',
        table: 'overtime_requests'
      }, (payload: RealtimePostgresChangesPayload<{
        id: string;
        employee_id: string;
        employee_name: string;
        department: string;
        status: string;
        date: string;
      }>) => {
        console.log('Overtime request update:', payload)
        
        // Refresh the requests when any change happens
        fetchOvertimeRequests()
        
        // Show notification for status changes
        if (payload.eventType === 'UPDATE' && 
            payload.old && payload.new &&
            payload.old.status !== payload.new.status) {
          const requestId = payload.new.id
          const status = payload.new.status
          
          // Notify employee when their request status changes
          if (user.id === payload.new.employee_id) {
            sonnerToast(`Request ${status}`, {
              description: `Your overtime request has been ${status}`,
              position: 'top-right'
            })
          }
        }
        
        // Notify managers when a new request is submitted
        if (payload.eventType === 'INSERT' && 
            user.role === 'manager' && 
            user.department === payload.new.department) {
          sonnerToast('New request', {
            description: `New overtime request from ${payload.new.employee_name}`,
            position: 'top-right'
          })
        }
      })
      .subscribe()
    
    // Cleanup subscription on component unmount
    return () => {
      supabase.removeChannel(overtimeChannel)
    }
  }, [user])

  // Fetch requests when the component mounts or user changes
  useEffect(() => {
    if (user) {
      fetchOvertimeRequests()
    }
  }, [user])

  const refreshRequests = async () => {
    await fetchOvertimeRequests()
  }

  const submitOvertimeRequest = async (
    request: Omit<OvertimeRequest, 'id' | 'employeeId' | 'employeeName' | 'status' | 'submittedAt'>
  ): Promise<boolean> => {
    if (!user) return false

    try {
      const { data, error } = await supabase
        .from('overtime_requests')
        .insert({
          employee_id: user.id,
          employee_name: user.name,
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
        toast({
          title: "Submission failed",
          description: "There was an error submitting your request",
          variant: "destructive"
        })
        return false
      }
      
      // No need to call fetchOvertimeRequests() here - the real-time subscription will handle it
      
      toast({
        title: "Request submitted",
        description: "Your overtime request has been submitted successfully"
      })
      
      return true
    } catch (error) {
      console.error('Error:', error)
      toast({
        title: "Submission failed",
        description: "There was an error submitting your request",
        variant: "destructive"
      })
      return false
    }
  }

  const updateRequestStatus = async (
    requestId: string, 
    status: OvertimeStatus, 
    comment: string
  ): Promise<boolean> => {
    if (!user) return false

    try {
      const { error } = await supabase
        .from('overtime_requests')
        .update({
          status,
          updated_at: new Date().toISOString(),
          approver_id: user.id,
          approver_name: user.name,
          approver_comment: comment
        })
        .eq('id', requestId)
      
      if (error) {
        console.error(`Error ${status} request:`, error)
        toast({
          title: "Update failed",
          description: "There was an error updating the request",
          variant: "destructive"
        })
        return false
      }
      
      // No need to call fetchOvertimeRequests() here - the real-time subscription will handle it
      
      const action = status === 'approved' ? 'approved' : 'rejected'
      
      toast({
        title: `Request ${action}`,
        description: `The overtime request has been ${action} successfully`
      })
      
      return true
    } catch (error) {
      console.error('Error:', error)
      toast({
        title: "Update failed",
        description: "There was an error updating the request",
        variant: "destructive"
      })
      return false
    }
  }

  const approveOvertimeRequest = (requestId: string, comment: string): Promise<boolean> => {
    return updateRequestStatus(requestId, 'approved', comment)
  }

  const rejectOvertimeRequest = (requestId: string, comment: string): Promise<boolean> => {
    return updateRequestStatus(requestId, 'rejected', comment)
  }

  const getOvertimeRequestById = (requestId: string): OvertimeRequest | undefined => {
    return overtimeRequests.find(request => request.id === requestId)
  }

  const getUserRequests = (): OvertimeRequest[] => {
    if (!user) return []
    return overtimeRequests.filter(request => request.employeeId === user.id)
  }

  const getDepartmentRequests = (): OvertimeRequest[] => {
    if (!user) return []
    return overtimeRequests.filter(request => request.department === user.department)
  }

  const getPendingRequests = (): OvertimeRequest[] => {
    if (!user) return []
    
    if (user.role === 'administrator') {
      return overtimeRequests.filter(request => request.status === 'pending')
    }
    
    if (user.role === 'senior_management') {
      return overtimeRequests.filter(request => request.status === 'pending')
    }
    
    if (user.role === 'manager') {
      return overtimeRequests.filter(
        request => request.status === 'pending' && request.department === user.department
      )
    }
    
    return []
  }

  const getDashboardStats = (): DashboardStats => {
    let requests = []
    
    if (!user) return {
      totalRequests: 0,
      pendingRequests: 0,
      approvedRequests: 0,
      rejectedRequests: 0,
      totalHours: 0,
      approvedHours: 0
    }
    
    if (user.role === 'employee') {
      requests = getUserRequests()
    } else if (user.role === 'manager') {
      requests = getDepartmentRequests()
    } else {
      requests = overtimeRequests
    }
    
    const totalRequests = requests.length
    const pendingRequests = requests.filter(r => r.status === 'pending').length
    const approvedRequests = requests.filter(r => r.status === 'approved').length
    const rejectedRequests = requests.filter(r => r.status === 'rejected').length
    
    const totalHours = requests.reduce((sum, r) => sum + r.hours, 0)
    const approvedHours = requests
      .filter(r => r.status === 'approved')
      .reduce((sum, r) => sum + r.hours, 0)
    
    return {
      totalRequests,
      pendingRequests,
      approvedRequests,
      rejectedRequests,
      totalHours,
      approvedHours
    }
  }

  const getOvertimeByDepartment = (): OvertimeByDepartment[] => {
    // Group overtime hours by department
    const departmentMap = new Map<string, number>()
    
    overtimeRequests
      .filter(r => r.status === 'approved')
      .forEach(request => {
        const hours = departmentMap.get(request.department) || 0
        departmentMap.set(request.department, hours + request.hours)
      })
    
    const totalHours = Array.from(departmentMap.values()).reduce((sum, hours) => sum + hours, 0)
    
    return Array.from(departmentMap.entries()).map(([department, hours]) => ({
      department,
      hours,
      percentage: totalHours > 0 ? (hours / totalHours) * 100 : 0
    }))
  }

  const getOvertimeTrend = (): OvertimeTrend[] => {
    // Process overtime data to get trends
    const lastFiveWeeks: OvertimeTrend[] = []
    
    // Group approved requests by week
    const now = new Date()
    
    for (let i = 4; i >= 0; i--) {
      const weekStart = new Date(now)
      weekStart.setDate(now.getDate() - (i * 7))
      
      const weekFormatted = new Date(weekStart).toISOString().split('T')[0]
      
      // Sum hours for requests in this week
      const weeklyHours = overtimeRequests
        .filter(r => r.status === 'approved')
        .filter(r => {
          const requestDate = new Date(r.date)
          const weekEnd = new Date(weekStart)
          weekEnd.setDate(weekStart.getDate() + 6)
          
          return requestDate >= weekStart && requestDate <= weekEnd
        })
        .reduce((sum, r) => sum + r.hours, 0)
      
      lastFiveWeeks.push({
        date: weekFormatted,
        hours: weeklyHours
      })
    }
    
    return lastFiveWeeks
  }

  return (
    <OvertimeContext.Provider value={{
      overtimeRequests,
      submitOvertimeRequest,
      approveOvertimeRequest,
      rejectOvertimeRequest,
      getOvertimeRequestById,
      getUserRequests,
      getDepartmentRequests,
      getPendingRequests,
      getDashboardStats,
      getOvertimeByDepartment,
      getOvertimeTrend,
      refreshRequests
    }}>
      {children}
    </OvertimeContext.Provider>
  )
}

export function useOvertime() {
  const context = useContext(OvertimeContext)
  if (context === undefined) {
    throw new Error('useOvertime must be used within an OvertimeProvider')
  }
  return context
}

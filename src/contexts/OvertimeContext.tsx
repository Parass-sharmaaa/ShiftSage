
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react'
import { OvertimeRequest, OvertimeStatus, DashboardStats, OvertimeByDepartment, OvertimeTrend } from '@/types'
import { useAuth } from './AuthContext'
import { useToast } from "@/hooks/use-toast"
import { useOvertimeSubscription } from "@/hooks/useOvertimeSubscription"
import { 
  fetchOvertimeRequests,
  submitOvertimeRequest,
  updateRequestStatus 
} from "@/services/overtimeService"
import {
  filterUserRequests,
  filterDepartmentRequests,
  filterPendingRequests,
  calculateDashboardStats,
  calculateOvertimeByDepartment,
  calculateOvertimeTrend
} from "@/utils/overtimeUtils"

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

  // Fetch requests when the component mounts or user changes
  useEffect(() => {
    if (user) {
      handleFetchOvertimeRequests()
    }
  }, [user])

  // Set up real-time subscription
  useOvertimeSubscription({
    user, 
    onDataChange: handleFetchOvertimeRequests
  })

  async function handleFetchOvertimeRequests() {
    if (!user) return

    try {
      const data = await fetchOvertimeRequests()
      setOvertimeRequests(data)
    } catch (error) {
      console.error('Error:', error)
      toast({
        title: "Failed to load data",
        description: "There was an error loading your requests",
        variant: "destructive"
      })
    }
  }

  const refreshRequests = async () => {
    await handleFetchOvertimeRequests()
  }

  const handleSubmitOvertimeRequest = async (
    request: Omit<OvertimeRequest, 'id' | 'employeeId' | 'employeeName' | 'status' | 'submittedAt'>
  ): Promise<boolean> => {
    if (!user) return false

    try {
      await submitOvertimeRequest(
        user.id,
        user.name,
        request
      )
      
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

  const handleUpdateRequestStatus = async (
    requestId: string, 
    status: OvertimeStatus, 
    comment: string
  ): Promise<boolean> => {
    if (!user) return false

    try {
      await updateRequestStatus(
        requestId,
        status,
        user.id,
        user.name,
        comment
      )
      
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
    return handleUpdateRequestStatus(requestId, 'approved', comment)
  }

  const rejectOvertimeRequest = (requestId: string, comment: string): Promise<boolean> => {
    return handleUpdateRequestStatus(requestId, 'rejected', comment)
  }

  const getOvertimeRequestById = (requestId: string): OvertimeRequest | undefined => {
    return overtimeRequests.find(request => request.id === requestId)
  }

  const getUserRequests = (): OvertimeRequest[] => {
    if (!user) return []
    return filterUserRequests(overtimeRequests, user.id)
  }

  const getDepartmentRequests = (): OvertimeRequest[] => {
    if (!user) return []
    return filterDepartmentRequests(overtimeRequests, user.department)
  }

  const getPendingRequests = (): OvertimeRequest[] => {
    if (!user) return []
    return filterPendingRequests(overtimeRequests, user)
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
    
    return calculateDashboardStats(requests)
  }

  const getOvertimeByDepartment = (): OvertimeByDepartment[] => {
    return calculateOvertimeByDepartment(overtimeRequests)
  }

  const getOvertimeTrend = (): OvertimeTrend[] => {
    return calculateOvertimeTrend(overtimeRequests)
  }

  return (
    <OvertimeContext.Provider value={{
      overtimeRequests,
      submitOvertimeRequest: handleSubmitOvertimeRequest,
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

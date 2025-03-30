
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react'
import { OvertimeRequest, OvertimeStatus, DashboardStats, OvertimeByDepartment, OvertimeTrend } from '@/types'
import { useAuth } from './AuthContext'
import { toast } from "sonner"
import { 
  filterUserRequests,
  filterDepartmentRequests,
  filterPendingRequests,
  calculateDashboardStats,
  calculateOvertimeByDepartment,
  calculateOvertimeTrend
} from "@/utils/overtimeUtils"

// Mock data for development
const mockOvertimeRequests: OvertimeRequest[] = [
  {
    id: '1',
    employeeId: '1',
    employeeName: 'John Employee',
    department: 'Production',
    date: '2025-03-25',
    hours: 2,
    startTime: '17:00',
    endTime: '19:00',
    justification: 'Complete assembly of urgent order',
    status: 'pending',
    submittedAt: '2025-03-23T10:00:00Z'
  },
  {
    id: '2',
    employeeId: '1',
    employeeName: 'John Employee',
    department: 'Production',
    date: '2025-03-20',
    hours: 3,
    startTime: '17:00',
    endTime: '20:00',
    justification: 'Inventory count',
    status: 'approved',
    submittedAt: '2025-03-18T14:30:00Z',
    updatedAt: '2025-03-19T09:15:00Z',
    approverId: '2',
    approverName: 'Mary Manager',
    approverComment: 'Approved for inventory requirements'
  },
  {
    id: '3',
    employeeId: '1',
    employeeName: 'John Employee',
    department: 'Production',
    date: '2025-03-15',
    hours: 2,
    startTime: '17:00',
    endTime: '19:00',
    justification: 'Training new staff',
    status: 'rejected',
    submittedAt: '2025-03-12T16:45:00Z',
    updatedAt: '2025-03-13T11:20:00Z',
    approverId: '2',
    approverName: 'Mary Manager',
    approverComment: 'Training should be scheduled during regular hours'
  }
]

interface OvertimeContextType {
  overtimeRequests: OvertimeRequest[]
  loading: boolean
  error: string | null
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
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const { user } = useAuth()

  // Load mock data on mount
  useEffect(() => {
    if (user) {
      handleFetchOvertimeRequests()
    }
  }, [user])

  async function handleFetchOvertimeRequests() {
    if (!user) return

    try {
      setLoading(true)
      setError(null)
      // In a real app, we would fetch from Supabase
      // For now, use mock data
      setOvertimeRequests(mockOvertimeRequests)
      console.log('Loaded mock overtime requests')
    } catch (error) {
      console.error('Error:', error)
      setError('Failed to load overtime requests')
      toast.error('Failed to load overtime requests', { 
        description: 'Please try refreshing the page or contact support'
      })
    } finally {
      setLoading(false)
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
      // Create a new request with a mock ID
      const newRequest: OvertimeRequest = {
        id: `${Date.now()}`, // Mock ID
        employeeId: user.id,
        employeeName: user.name,
        status: 'pending',
        submittedAt: new Date().toISOString(),
        ...request
      }
      
      // Add to local state
      setOvertimeRequests(prev => [newRequest, ...prev])
      
      toast.success("Request submitted", {
        description: "Your overtime request has been submitted successfully"
      })
      
      return true
    } catch (error) {
      console.error('Error:', error)
      toast.error("Submission failed", {
        description: "There was an error submitting your request"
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
      // Update the request in local state
      setOvertimeRequests(prev => 
        prev.map(req => 
          req.id === requestId
            ? {
                ...req,
                status,
                updatedAt: new Date().toISOString(),
                approverId: user.id,
                approverName: user.name,
                approverComment: comment
              }
            : req
        )
      )
      
      const action = status === 'approved' ? 'approved' : 'rejected'
      
      toast.success(`Request ${action}`, {
        description: `The overtime request has been ${action} successfully`
      })
      
      return true
    } catch (error) {
      console.error('Error:', error)
      toast.error("Update failed", {
        description: "There was an error updating the request"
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
      loading,
      error,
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

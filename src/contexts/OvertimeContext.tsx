
import React, { createContext, useContext, useState, ReactNode } from 'react'
import { OvertimeRequest, OvertimeStatus, DashboardStats, OvertimeByDepartment, OvertimeTrend } from '@/types'
import { useAuth } from './AuthContext'
import { useToast } from "@/hooks/use-toast"

// Mock data for initial development
const mockOvertimeRequests: OvertimeRequest[] = [
  {
    id: '1',
    employeeId: '1',
    employeeName: 'John Employee',
    department: 'Production',
    date: '2023-05-15',
    hours: 2,
    startTime: '17:00',
    endTime: '19:00',
    justification: 'Completing urgent order for customer',
    status: 'approved',
    submittedAt: '2023-05-14T10:30:00Z',
    updatedAt: '2023-05-14T14:20:00Z',
    approverId: '2',
    approverName: 'Mary Manager',
    approverComment: 'Approved due to customer deadline'
  },
  {
    id: '2',
    employeeId: '1',
    employeeName: 'John Employee',
    department: 'Production',
    date: '2023-05-20',
    hours: 1.5,
    startTime: '17:00',
    endTime: '18:30',
    justification: 'Maintenance of production line',
    status: 'pending',
    submittedAt: '2023-05-18T09:15:00Z'
  },
  {
    id: '3',
    employeeId: '1',
    employeeName: 'John Employee',
    department: 'Production',
    date: '2023-05-10',
    hours: 1,
    startTime: '17:00',
    endTime: '18:00',
    justification: 'Inventory count',
    status: 'rejected',
    submittedAt: '2023-05-09T11:45:00Z',
    updatedAt: '2023-05-09T16:30:00Z',
    approverId: '2',
    approverName: 'Mary Manager',
    approverComment: 'Not necessary, can be done during regular hours'
  },
  {
    id: '4',
    employeeId: '5',
    employeeName: 'Jane Smith',
    department: 'Production',
    date: '2023-05-22',
    hours: 3,
    startTime: '16:00',
    endTime: '19:00',
    justification: 'Emergency order processing',
    status: 'pending',
    submittedAt: '2023-05-21T08:30:00Z'
  },
  {
    id: '5',
    employeeId: '6',
    employeeName: 'Robert Johnson',
    department: 'Warehouse',
    date: '2023-05-18',
    hours: 2.5,
    startTime: '17:30',
    endTime: '20:00',
    justification: 'Loading shipments for early morning dispatch',
    status: 'approved',
    submittedAt: '2023-05-17T14:00:00Z',
    updatedAt: '2023-05-17T16:45:00Z',
    approverId: '7',
    approverName: 'Barbara Wilson',
    approverComment: 'Approved to meet shipping schedule'
  }
]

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
}

const OvertimeContext = createContext<OvertimeContextType | undefined>(undefined)

export function OvertimeProvider({ children }: { children: ReactNode }) {
  const [overtimeRequests, setOvertimeRequests] = useState<OvertimeRequest[]>(mockOvertimeRequests)
  const { user } = useAuth()
  const { toast } = useToast()

  const submitOvertimeRequest = async (
    request: Omit<OvertimeRequest, 'id' | 'employeeId' | 'employeeName' | 'status' | 'submittedAt'>
  ): Promise<boolean> => {
    if (!user) return false

    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 800))
      
      const newRequest: OvertimeRequest = {
        id: String(Date.now()),
        employeeId: user.id,
        employeeName: user.name,
        status: 'pending',
        submittedAt: new Date().toISOString(),
        ...request
      }
      
      setOvertimeRequests(prev => [...prev, newRequest])
      
      toast({
        title: "Request submitted",
        description: "Your overtime request has been submitted successfully"
      })
      
      return true
    } catch (error) {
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
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 800))
      
      setOvertimeRequests(prev => 
        prev.map(request => {
          if (request.id === requestId) {
            return {
              ...request,
              status,
              updatedAt: new Date().toISOString(),
              approverId: user.id,
              approverName: user.name,
              approverComment: comment
            }
          }
          return request
        })
      )
      
      const action = status === 'approved' ? 'approved' : 'rejected'
      
      toast({
        title: `Request ${action}`,
        description: `The overtime request has been ${action} successfully`
      })
      
      return true
    } catch (error) {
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
    // Mock data for overtime trends
    return [
      { date: '2023-05-01', hours: 12 },
      { date: '2023-05-08', hours: 18 },
      { date: '2023-05-15', hours: 15 },
      { date: '2023-05-22', hours: 20 },
      { date: '2023-05-29', hours: 16 }
    ]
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
      getOvertimeTrend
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

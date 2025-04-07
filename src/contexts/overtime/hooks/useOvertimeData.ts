
import { useState, useEffect } from 'react'
import { OvertimeRequest, User, Shift } from '@/types'
import { useAuth } from '@/contexts/AuthContext'
import { fetchOvertimeRequests } from '@/services/overtimeService'

export function useOvertimeData() {
  const [overtimeRequests, setOvertimeRequests] = useState<OvertimeRequest[]>([])
  const [employees, setEmployees] = useState<User[]>([])
  const [shifts, setShifts] = useState<Shift[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  const { user } = useAuth()
  
  const refreshRequests = async () => {
    try {
      setLoading(true)
      const requests = await fetchOvertimeRequests()
      setOvertimeRequests(requests)
      setError(null)
    } catch (err) {
      console.error('Failed to refresh overtime requests:', err)
      setError('Failed to load overtime requests')
    } finally {
      setLoading(false)
    }
  }
  
  // Load initial data
  useEffect(() => {
    refreshRequests()
    
    // Mock employee data for now
    setEmployees([
      {
        id: '1',
        name: 'John Doe',
        email: 'john@example.com',
        role: 'employee',
        department: 'Engineering'
      },
      {
        id: '2',
        name: 'Jane Smith',
        email: 'jane@example.com',
        role: 'employee',
        department: 'Marketing'
      }
    ])
    
    // Mock shift data
    setShifts([
      {
        id: '1',
        name: 'Morning',
        startTime: '08:00',
        endTime: '16:00'
      },
      {
        id: '2',
        name: 'Evening',
        startTime: '16:00',
        endTime: '00:00'
      }
    ])
  }, [])
  
  return {
    overtimeRequests,
    setOvertimeRequests,
    employees,
    shifts,
    loading,
    error,
    refreshRequests,
    user
  }
}

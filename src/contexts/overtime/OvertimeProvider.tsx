
import React, { createContext, useState, ReactNode, useEffect } from 'react'
import { OvertimeRequest, OvertimeStatus, EmployeeOvertimeCompliance, WorkerType, User, OvertimeAnalytics } from '@/types'
import { useAuth } from '../AuthContext'
import { toast } from "sonner"
import { OvertimeContextType } from './OvertimeContextTypes'
import { mockOvertimeRequests } from '@/data/mockOvertimeData'
import { 
  filterUserRequests,
  filterDepartmentRequests,
  filterPendingRequests,
  calculateDashboardStats,
  calculateOvertimeByDepartment,
  calculateOvertimeTrend,
  generateProductivityMetrics,
  generateCostAnalysisData,
  generateDepartmentComparison,
  generateShiftOvertimeTrends,
  generateResidencyData,
  generateAnalyticsSummary
} from "@/utils/overtimeUtils"

const mockEmployees: User[] = [
  { id: '1', name: 'John Doe', email: 'john@example.com', role: 'employee', department: 'Production', shift: 'Morning', position: 'Operator', workerType: 'local' },
  { id: '2', name: 'Jane Smith', email: 'jane@example.com', role: 'employee', department: 'Production', shift: 'Evening', position: 'Technician', workerType: 'foreign' },
  { id: '3', name: 'Sam Wilson', email: 'sam@example.com', role: 'employee', department: 'Logistics', shift: 'Night', position: 'Coordinator', workerType: 'local' },
  { id: '4', name: 'Tom Harris', email: 'tom@example.com', role: 'employee', department: 'Logistics', shift: 'Morning', position: 'Driver', workerType: 'foreign' },
  { id: '5', name: 'Sarah Kim', email: 'sarah@example.com', role: 'employee', department: 'Production', shift: 'Morning', position: 'Quality Control', workerType: 'local' },
]

const MAX_OVERTIME_HOURS = 104;

export const OvertimeContext = createContext<OvertimeContextType | undefined>(undefined)

export function OvertimeProvider({ children }: { children: ReactNode }) {
  const [overtimeRequests, setOvertimeRequests] = useState<OvertimeRequest[]>([])
  const [employees, setEmployees] = useState<User[]>(mockEmployees)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const { user } = useAuth()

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
      const newRequest: OvertimeRequest = {
        id: `${Date.now()}`,
        employeeId: user.id,
        employeeName: user.name,
        status: 'pending',
        submittedAt: new Date().toISOString(),
        ...request
      }
      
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

  const getDashboardStats = () => {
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

  const getOvertimeByDepartment = () => {
    return calculateOvertimeByDepartment(overtimeRequests)
  }

  const getOvertimeTrend = () => {
    return calculateOvertimeTrend(overtimeRequests)
  }

  const getProductivityMetrics = () => {
    return generateProductivityMetrics()
  }

  const getCostAnalysisData = () => {
    return generateCostAnalysisData()
  }

  const getAnalyticsSummary = () => {
    return generateAnalyticsSummary()
  }

  const getDepartmentComparison = () => {
    return generateDepartmentComparison()
  }

  const getShiftOvertimeTrends = () => {
    return generateShiftOvertimeTrends()
  }

  const getResidencyData = () => {
    return generateResidencyData()
  }

  const checkEmployeeOvertimeEligibility = (employeeId: string, hours: number) => {
    const employee = employees.find(emp => emp.id === employeeId);
    if (!employee) {
      return { eligible: false, reason: 'Employee not found' };
    }
    
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();
    
    const thisMonthRequests = overtimeRequests.filter(req => {
      const requestDate = new Date(req.date);
      return req.employeeId === employeeId && 
        requestDate.getMonth() === currentMonth && 
        requestDate.getFullYear() === currentYear &&
        (req.status === 'approved' || req.status === 'pending');
    });
    
    const totalHoursThisMonth = thisMonthRequests.reduce((sum, req) => sum + req.hours, 0);
    const remainingHours = MAX_OVERTIME_HOURS - totalHoursThisMonth;
    
    if (totalHoursThisMonth + hours > MAX_OVERTIME_HOURS) {
      return { 
        eligible: true, 
        requiresVPApproval: true,
        reason: `Employee has ${remainingHours} hours remaining before hitting the 104 hour limit. This request requires VP approval.`
      };
    }
    
    const workerType = employee.workerType || 'local';
    // Calculate days off required based on worker type
    const daysOffRequired = workerType === 'local' ? 2 : 1;
    
    // Determine available days off - this is mocked for now
    // In a real app, you'd check the employee's schedule
    const daysOffRemaining = daysOffRequired; // Mocked for this demo
    
    if (daysOffRemaining < daysOffRequired) {
      return { 
        eligible: false, 
        reason: `Employee must have at least ${daysOffRequired} days off before working overtime.`
      };
    }
    
    return { eligible: true };
  };

  const getEmployeeOvertimeCompliance = (employeeId: string): EmployeeOvertimeCompliance => {
    const employee = employees.find(emp => emp.id === employeeId);
    if (!employee) {
      throw new Error('Employee not found');
    }
    
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();
    
    const thisMonthRequests = overtimeRequests.filter(req => {
      const requestDate = new Date(req.date);
      return req.employeeId === employeeId && 
        requestDate.getMonth() === currentMonth && 
        requestDate.getFullYear() === currentYear &&
        (req.status === 'approved' || req.status === 'pending');
    });
    
    const totalHoursThisMonth = thisMonthRequests.reduce((sum, req) => sum + req.hours, 0);
    const remainingHours = MAX_OVERTIME_HOURS - totalHoursThisMonth;
    
    const workerType = employee.workerType || 'local';
    const daysOffRequired = workerType === 'local' ? 2 : 1;
    
    return {
      employeeId,
      employeeName: employee.name,
      department: employee.department,
      totalHoursThisMonth,
      remainingHours,
      workerType: workerType as WorkerType,
      daysOffRemaining: daysOffRequired
    };
  };

  const getDepartmentEmployees = (departmentId: string): User[] => {
    return employees.filter(emp => emp.department === departmentId);
  };

  const submitDepartmentOvertimeRequest = async (
    requests: Array<Omit<OvertimeRequest, 'id' | 'status' | 'submittedAt' | 'submittedById' | 'submittedByName'>>
  ): Promise<boolean> => {
    if (!user) return false;

    try {
      const newRequests = requests.map(request => {
        const employee = employees.find(emp => emp.id === request.employeeId);
        
        const eligibility = checkEmployeeOvertimeEligibility(request.employeeId, request.hours);
        const status = eligibility.requiresVPApproval ? 'pending_vp_approval' : 'pending';
        
        return {
          id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          status,
          submittedAt: new Date().toISOString(),
          submittedById: user.id,
          submittedByName: user.name,
          employeeName: employee?.name || 'Unknown Employee',
          vpApprovalRequired: eligibility.requiresVPApproval || false,
          workerType: employee?.workerType as WorkerType || 'local',
          ...request
        } as OvertimeRequest;
      });
      
      setOvertimeRequests(prev => [...newRequests, ...prev]);
      
      toast.success("Requests submitted", {
        description: `${newRequests.length} overtime requests have been submitted`
      });
      
      return true;
    } catch (error) {
      console.error('Error:', error);
      toast.error("Submission failed", {
        description: "There was an error submitting the requests"
      });
      return false;
    }
  };

  const approveOvertimeRequestAsVP = async (
    requestId: string, 
    comment: string
  ): Promise<boolean> => {
    if (!user) return false;
    if (user.role !== 'vp' && user.role !== 'administrator') {
      toast.error("Unauthorized", {
        description: "Only VP level users can approve these requests"
      });
      return false;
    }

    try {
      setOvertimeRequests(prev => 
        prev.map(req => 
          req.id === requestId
            ? {
                ...req,
                status: 'approved',
                updatedAt: new Date().toISOString(),
                vpApproverId: user.id,
                vpApproverName: user.name,
                vpApproverComment: comment
              }
            : req
        )
      );
      
      toast.success("Request approved", {
        description: "The overtime request has been approved by VP"
      });
      
      return true;
    } catch (error) {
      console.error('Error:', error);
      toast.error("Approval failed", {
        description: "There was an error approving the request"
      });
      return false;
    }
  };

  const getOvertimeAnalytics = (filters?: {
    departmentId?: string, 
    startDate?: string, 
    endDate?: string,
    shift?: string
  }): OvertimeAnalytics => {
    let filteredRequests = [...overtimeRequests];
    
    if (filters) {
      if (filters.departmentId) {
        filteredRequests = filteredRequests.filter(req => req.department === filters.departmentId);
      }
      
      if (filters.startDate) {
        const startDate = new Date(filters.startDate);
        filteredRequests = filteredRequests.filter(req => new Date(req.date) >= startDate);
      }
      
      if (filters.endDate) {
        const endDate = new Date(filters.endDate);
        filteredRequests = filteredRequests.filter(req => new Date(req.date) <= endDate);
      }
      
      if (filters.shift) {
        filteredRequests = filteredRequests.filter(req => req.shift === filters.shift);
      }
    }
    
    const approvedRequests = filteredRequests.filter(req => req.status === 'approved');
    
    const dayMap: Map<string, { hours: number, employees: Set<string>, dayType: 'normal' | 'sunday' | 'public_holiday' }> = new Map();
    
    approvedRequests.forEach(req => {
      const date = req.date;
      const dayType = req.dayType || 'normal';
      
      if (!dayMap.has(date)) {
        dayMap.set(date, { hours: 0, employees: new Set(), dayType });
      }
      
      const day = dayMap.get(date)!;
      day.hours += req.hours;
      day.employees.add(req.employeeId);
    });
    
    const dayWiseDistribution = Array.from(dayMap.entries()).map(([date, data]) => ({
      date,
      hours: data.hours,
      employeeCount: data.employees.size,
      dayType: data.dayType
    }));
    
    const shiftMap: Map<string, { hours: number, employees: Set<string> }> = new Map();
    
    approvedRequests.forEach(req => {
      const shift = req.shift || 'Unknown';
      
      if (!shiftMap.has(shift)) {
        shiftMap.set(shift, { hours: 0, employees: new Set() });
      }
      
      const shiftData = shiftMap.get(shift)!;
      shiftData.hours += req.hours;
      shiftData.employees.add(req.employeeId);
    });
    
    const shiftWiseDistribution = Array.from(shiftMap.entries()).map(([shift, data]) => ({
      shift,
      hours: data.hours,
      employeeCount: data.employees.size
    }));
    
    const publicHolidayRequests = approvedRequests.filter(req => req.dayType === 'public_holiday');
    const holidayMap: Map<string, { hours: number, employees: Set<string>, holiday: string }> = new Map();
    
    publicHolidayRequests.forEach(req => {
      const date = req.date;
      const holiday = "Public Holiday";
      
      if (!holidayMap.has(date)) {
        holidayMap.set(date, { hours: 0, employees: new Set(), holiday });
      }
      
      const day = holidayMap.get(date)!;
      day.hours += req.hours;
      day.employees.add(req.employeeId);
    });
    
    const publicHolidayOvertime = Array.from(holidayMap.entries()).map(([date, data]) => ({
      date,
      holiday: data.holiday,
      hours: data.hours,
      employeeCount: data.employees.size
    }));
    
    const departmentMap: Map<string, { hours: number, employees: Set<string> }> = new Map();
    
    approvedRequests.forEach(req => {
      const department = req.department;
      
      if (!departmentMap.has(department)) {
        departmentMap.set(department, { hours: 0, employees: new Set() });
      }
      
      const dept = departmentMap.get(department)!;
      dept.hours += req.hours;
      dept.employees.add(req.employeeId);
    });
    
    const departmentSummary = Array.from(departmentMap.entries()).map(([department, data]) => ({
      department,
      totalHours: data.hours,
      employeeCount: data.employees.size
    }));
    
    const employeeMap: Map<string, { hours: number, name: string, department: string, workerType: WorkerType }> = new Map();
    
    approvedRequests.forEach(req => {
      const employeeId = req.employeeId;
      
      if (!employeeMap.has(employeeId)) {
        const employee = employees.find(emp => emp.id === employeeId);
        employeeMap.set(employeeId, { 
          hours: 0, 
          name: req.employeeName, 
          department: req.department,
          workerType: (employee?.workerType as WorkerType) || 'local'
        });
      }
      
      const emp = employeeMap.get(employeeId)!;
      emp.hours += req.hours;
    });
    
    const employeeSummary = Array.from(employeeMap.entries()).map(([employeeId, data]) => ({
      employeeId,
      employeeName: data.name,
      department: data.department,
      totalHours: data.hours,
      workerType: data.workerType
    }));
    
    return {
      dayWiseDistribution,
      shiftWiseDistribution,
      publicHolidayOvertime,
      departmentSummary,
      employeeSummary
    };
  };

  const uploadWorkerTypeMetadata = async (file: File): Promise<{
    success: boolean, 
    message: string, 
    updatedCount?: number
  }> => {
    try {
      const reader = new FileReader();
      
      return new Promise((resolve, reject) => {
        reader.onload = (event) => {
          if (!event.target?.result) {
            reject({ success: false, message: "Failed to read file" });
            return;
          }
          
          const content = event.target.result as string;
          const lines = content.split('\n');
          
          const data = lines.slice(1).filter(line => line.trim() !== '');
          let updatedCount = 0;
          
          setEmployees(prev => {
            const updated = [...prev];
            
            data.forEach(line => {
              const [employeeId, workerType] = line.split(',');
              const index = updated.findIndex(emp => emp.id === employeeId);
              
              if (index !== -1 && (workerType === 'local' || workerType === 'foreign')) {
                updated[index] = {
                  ...updated[index],
                  workerType: workerType as WorkerType
                };
                updatedCount++;
              }
            });
            
            return updated;
          });
          
          resolve({
            success: true,
            message: `Successfully processed worker type metadata`,
            updatedCount
          });
        };
        
        reader.onerror = () => {
          reject({ success: false, message: "Error reading file" });
        };
        
        reader.readAsText(file);
      });
    } catch (error) {
      console.error('Error uploading worker type metadata:', error);
      return {
        success: false,
        message: "Failed to process worker type metadata file"
      };
    }
  };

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
      getProductivityMetrics,
      getCostAnalysisData,
      getAnalyticsSummary,
      getDepartmentComparison,
      getShiftOvertimeTrends,
      getResidencyData,
      refreshRequests,
      
      submitDepartmentOvertimeRequest,
      approveOvertimeRequestAsVP,
      getEmployeeOvertimeCompliance,
      getDepartmentEmployees,
      getOvertimeAnalytics,
      checkEmployeeOvertimeEligibility,
      uploadWorkerTypeMetadata
    }}>
      {children}
    </OvertimeContext.Provider>
  )
}

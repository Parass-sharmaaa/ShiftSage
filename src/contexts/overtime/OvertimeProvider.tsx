
import React, { createContext, ReactNode, useMemo, useState, useEffect } from 'react'
import { OvertimeContextType } from './OvertimeContextTypes'
import { useOvertimeData } from './hooks/useOvertimeData'
import { useApprovalHandlers } from './hooks/useApprovalHandlers'
import { useSubmissionHandlers } from './hooks/useSubmissionHandlers'
import { userProfileToUser } from '@/utils/typeAdapters'
import { User, OvertimeRequest, Shift, AnalyticsSummary } from '@/types'
import { supabase } from '@/integrations/supabase/client'
import { toast } from 'sonner'
import { safeLog, safeErrorLog } from '@/utils/logging'

export const OvertimeContext = createContext<OvertimeContextType>({
  overtimeRequests: [],
  employees: [],
  loading: false,
  error: null,
  submitOvertimeRequest: async () => false,
  approveOvertimeRequest: async () => false,
  rejectOvertimeRequest: async () => false,
  refreshRequests: async () => {},
  submitDepartmentOvertimeRequest: async () => false,
  approveOvertimeRequestAsVP: async () => false,
  uploadWorkerTypeMetadata: async () => false,
  getUserRequests: () => [],
  getPendingRequests: () => [],
  getDepartmentRequests: () => [],
  getOvertimeRequestById: () => null,
  getDashboardStats: () => ({
    totalRequests: 0,
    pendingRequests: 0,
    approvedRequests: 0,
    rejectedRequests: 0,
    totalHours: 0,
    approvedHours: 0
  }),
  getOvertimeByDepartment: () => [],
  getOvertimeTrend: () => [],
  getProductivityMetrics: () => [],
  getDepartmentComparison: () => [],
  getShiftOvertimeTrends: () => [],
  getResidencyData: () => [],
  getAnalyticsSummary: () => ({
    totalHours: 0,
    averageHours: 0,
    changePercent: 0
  }),
  getEmployeeMonthlyOvertimeHours: () => 0,
  getDepartmentEmployees: async () => [], 
  getAllEmployees: async () => [], 
  getShifts: () => [],
  checkEmployeeOvertimeEligibility: async () => ({ requiresVPApproval: false }),
  getAllRequests: () => [],
  realTimeEnabled: false
});

export function OvertimeProvider({ children }: { children: ReactNode }) {
  const [dbShifts, setDbShifts] = useState<Shift[]>([]);
  const [realTimeEnabled, setRealTimeEnabled] = useState(false);
  
  useEffect(() => {
    fetchShifts();
    setupRealtimeSubscription();
  }, []);
  
  const fetchShifts = async () => {
    try {
      const { data, error } = await supabase
        .from('shifts')
        .select('*')
        .order('name');
        
      if (error) {
        safeErrorLog("OvertimeProvider", error, "Error fetching shifts");
        return;
      }
      
      if (data && data.length > 0) {
        const formattedShifts: Shift[] = data.map(shift => ({
          id: shift.id,
          name: shift.name,
          start_time: shift.start_time,
          end_time: shift.end_time,
          startTime: shift.start_time, // Add the camelCase aliases
          endTime: shift.end_time,     // Add the camelCase aliases
          company_id: shift.company_id
        }));
        setDbShifts(formattedShifts);
      }
    } catch (error) {
      safeErrorLog("OvertimeProvider", error, "Error in fetchShifts");
    }
  };
  
  // Function to fetch requests directly from the database
  const fetchRequestsFromDB = async () => {
    try {
      const { data, error } = await supabase
        .from('overtime_requests')
        .select('*')
        .order('submitted_at', { ascending: false });
      
      if (error) {
        safeErrorLog("OvertimeProvider", error, "Error fetching overtime requests");
        return;
      }
      
      if (data) {
        setOvertimeRequests(data);
      }
    } catch (error) {
      safeErrorLog("OvertimeProvider", error, "Error in fetchRequestsFromDB");
    }
  };
  
  const setupRealtimeSubscription = async () => {
    try {
      const channel = supabase.channel('overtime-context-changes')
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'overtime_requests'
        }, (payload) => {
          safeLog("OvertimeContext", "Received real-time update, refreshing data");
          fetchRequestsFromDB();
        })
        .subscribe((status) => {
          safeLog("OvertimeContext", `Subscription status: ${status}`);
          setRealTimeEnabled(status === 'SUBSCRIBED');
        });
        
      return () => {
        supabase.removeChannel(channel);
      };
    } catch (error) {
      safeErrorLog("OvertimeProvider", error, "Error setting up real-time subscription");
    }
  };

  const { 
    overtimeRequests, 
    setOvertimeRequests, 
    employees, 
    shifts: defaultShifts, 
    loading, 
    error,
    refreshRequests: baseRefreshRequests,
    user,
    getOvertimeRequestById,
    getUserRequests,
    getPendingRequests,
    getDepartmentRequests,
    getDashboardStats,
    getOvertimeByDepartment,
    getOvertimeTrend,
    getProductivityMetrics,
    getDepartmentComparison,
    getShiftOvertimeTrends,
    getResidencyData,
    checkEmployeeOvertimeEligibility,
    getDepartmentEmployees,
    getAllEmployees,
    getShifts: originalGetShifts,
    getAllRequests
  } = useOvertimeData()
  
  const shifts = dbShifts.length > 0 ? dbShifts : defaultShifts;
  
  const getShifts = () => shifts;
  
  const adaptedUser = userProfileToUser(user)
  
  const {
    submitOvertimeRequest: hookSubmitOvertimeRequest,
    submitDepartmentOvertimeRequest: hookSubmitDepartmentOvertimeRequest,
    uploadWorkerTypeMetadata: hookUploadWorkerTypeMetadata
  } = useSubmissionHandlers(adaptedUser, employees, overtimeRequests, setOvertimeRequests)
  
  const {
    approveOvertimeRequest: hookApproveOvertimeRequest,
    rejectOvertimeRequest: hookRejectOvertimeRequest,
    approveOvertimeRequestAsVP: hookApproveOvertimeRequestAsVP
  } = useApprovalHandlers(adaptedUser, setOvertimeRequests)
  
  const submitOvertimeRequest = async (employeeId: string, request: any): Promise<boolean> => {
    return hookSubmitOvertimeRequest(employeeId, request)
  }
  
  const getAnalyticsSummary = (): AnalyticsSummary => {
    try {
      if (
        user && 
        !['super_admin', 'hr', 'plant_manager', 'department_head'].includes(user.role)
      ) {
        return {
          totalHours: 0,
          averageHours: 0,
          changePercent: 0,
          avgOvertimeHoursPerEmployee: 0,
          avgOvertimeHoursTrend: 0,
          productivityIndex: 0,
          productivityIndexTrend: 0,
          overtimeApprovalRate: 0,
          overtimeApprovalRateTrend: 0
        };
      }
      
      const approvedRequests = overtimeRequests.filter(req => req.status === 'approved');
      const totalHours = approvedRequests.reduce((sum, req) => sum + req.hours, 0);
      const uniqueEmployees = new Set(approvedRequests.map(req => req.employeeId)).size;
      
      return {
        totalHours,
        averageHours: uniqueEmployees > 0 ? totalHours / uniqueEmployees : 0,
        changePercent: 5,
        avgOvertimeHoursPerEmployee: uniqueEmployees > 0 ? totalHours / uniqueEmployees : 0,
        avgOvertimeHoursTrend: 2,
        productivityIndex: 85,
        productivityIndexTrend: 3,
        overtimeApprovalRate: overtimeRequests.length > 0 
          ? (approvedRequests.length / overtimeRequests.length) * 100 
          : 0,
        overtimeApprovalRateTrend: -1
      };
    } catch (error) {
      safeErrorLog("OvertimeProvider", error, "Error calculating analytics summary");
      return {
        totalHours: 0,
        averageHours: 0,
        changePercent: 0,
        avgOvertimeHoursPerEmployee: 0,
        avgOvertimeHoursTrend: 0,
        productivityIndex: 0,
        productivityIndexTrend: 0,
        overtimeApprovalRate: 0,
        overtimeApprovalRateTrend: 0
      };
    }
  };
  
  const getEmployeeMonthlyOvertimeHours = (employeeId?: string): number => {
    try {
      if (!employeeId) return 0;
      
      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();
      
      const employeeRequests = overtimeRequests.filter(req => 
        req.employeeId === employeeId && 
        req.status === 'approved'
      );
      
      return employeeRequests.reduce((total, req) => {
        if (!req.date) return total;
        
        const reqDate = new Date(req.date);
        if (reqDate.getMonth() === currentMonth && reqDate.getFullYear() === currentYear) {
          return total + req.hours;
        }
        return total;
      }, 0);
    } catch (error) {
      safeErrorLog("OvertimeProvider", error, "Error calculating employee monthly overtime hours");
      return 0;
    }
  };
  
  const syncCheckEmployeeOvertimeEligibility = async (employeeId: string, hours: number) => {
    try {
      const { data, error } = await supabase
        .from('companies')
        .select('max_overtime_hours')
        .eq('is_deleted', false)
        .limit(1)
      
      const maxOvertime = data && data[0]?.max_overtime_hours || 104
      const currentEmployeeRequests = overtimeRequests.filter(req => req.employeeId === employeeId && req.status === 'approved')
      
      const now = new Date()
      const currentMonth = now.getMonth()
      const currentYear = now.getFullYear()
      
      const monthlyHours = currentEmployeeRequests.reduce((total, req) => {
        const reqDate = new Date(req.date)
        if (reqDate.getMonth() === currentMonth && reqDate.getFullYear() === currentYear) {
          return total + req.hours
        }
        return total
      }, 0)
      
      return { 
        requiresVPApproval: (monthlyHours + hours) > maxOvertime,
        currentMonthlyHours: monthlyHours,
        maxAllowedHours: maxOvertime
      }
    } catch (error) {
      safeErrorLog("OvertimeProvider", error, "Error checking overtime eligibility")
      return { requiresVPApproval: false }
    }
  }
  
  // Use a combined refresh function that utilizes both the base and direct DB methods
  const refreshRequests = async () => {
    await baseRefreshRequests();
    await fetchRequestsFromDB();
  };

  const contextValue = useMemo(() => ({
    overtimeRequests,
    employees,
    loading,
    error,
    submitOvertimeRequest,
    approveOvertimeRequest: hookApproveOvertimeRequest,
    rejectOvertimeRequest: hookRejectOvertimeRequest,
    refreshRequests,
    submitDepartmentOvertimeRequest: hookSubmitDepartmentOvertimeRequest,
    approveOvertimeRequestAsVP: hookApproveOvertimeRequestAsVP,
    uploadWorkerTypeMetadata: hookUploadWorkerTypeMetadata,
    getOvertimeRequestById,
    getUserRequests,
    getPendingRequests,
    getDepartmentRequests,
    getDashboardStats,
    getOvertimeByDepartment,
    getOvertimeTrend,
    getProductivityMetrics,
    getDepartmentComparison,
    getShiftOvertimeTrends,
    getResidencyData,
    getAnalyticsSummary,
    getEmployeeMonthlyOvertimeHours,
    getDepartmentEmployees,
    getAllEmployees,
    getShifts,
    checkEmployeeOvertimeEligibility: syncCheckEmployeeOvertimeEligibility,
    getAllRequests,
    realTimeEnabled
  }), [
    overtimeRequests,
    employees,
    loading,
    error,
    hookSubmitOvertimeRequest,
    hookApproveOvertimeRequest,
    hookRejectOvertimeRequest,
    refreshRequests,
    hookSubmitDepartmentOvertimeRequest,
    hookApproveOvertimeRequestAsVP,
    hookUploadWorkerTypeMetadata,
    getOvertimeRequestById,
    getUserRequests,
    getPendingRequests,
    getDepartmentRequests,
    getDashboardStats,
    getOvertimeByDepartment,
    getOvertimeTrend,
    getProductivityMetrics,
    getDepartmentComparison,
    getShiftOvertimeTrends,
    getResidencyData,
    getDepartmentEmployees,
    getAllEmployees,
    shifts,
    getAllRequests,
    realTimeEnabled
  ])

  return (
    <OvertimeContext.Provider value={contextValue}>
      {children}
    </OvertimeContext.Provider>
  )
}

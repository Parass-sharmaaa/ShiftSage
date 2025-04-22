import React, { ReactNode, useMemo } from 'react'
import { supabase } from '@/integrations/supabase/client'
import type { OvertimeRequest } from '@/types/supabase-types'
import { OvertimeContext, OVERTIME_CONTEXT_TEST } from './OvertimeContext'
console.log('OVERTIME_CONTEXT_TEST', OVERTIME_CONTEXT_TEST);

import { useOvertimeData } from './hooks/useOvertimeData'
import { useApprovalHandlers } from './hooks/useApprovalHandlers'
import { useSubmissionHandlers } from './hooks/useSubmissionHandlers'

import { useShifts } from './hooks/useShifts'
import { useAnalytics } from './hooks/useAnalytics'
import { useEligibilityCheck } from './hooks/useEligibilityCheck'
import { useRequestsFetching } from './hooks/useRequestsFetching'
import { userProfileToUser } from '@/utils/typeAdapters'
import { toast } from 'sonner'
import { NotificationService } from '@/services/notificationService'
import { submitDepartmentOvertimeRequest } from './utils/requestHandlers'

export function OvertimeProvider({ children }: { children: ReactNode }): JSX.Element {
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
    getDepartmentEmployees,
    getAllEmployees,
    getAllRequests
  } = useOvertimeData()
  
  // Use our new hooks
  const { shifts, getShifts } = useShifts(defaultShifts)
  const { getAnalyticsSummary, getEmployeeMonthlyOvertimeHours } = useAnalytics(overtimeRequests, user)
  const { checkEmployeeOvertimeEligibility } = useEligibilityCheck(overtimeRequests)
  const { refreshRequests } = useRequestsFetching(setOvertimeRequests, baseRefreshRequests)
  
  // Centralized real-time subscription for overtime_requests
  React.useEffect(() => {
    const channel = supabase
      .channel('overtime-requests-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'overtime_requests' }, () => {
        refreshRequests();
      })
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [refreshRequests]);

  // Prepare user for submission and approval handlers
  const adaptedUser = userProfileToUser(user)
  
  // Import submission handlers and assign to local variable
  const {
    submitOvertimeRequest,
    // TODO: If prepareOvertimeRequest and submitPendingRequest are provided by this hook, destructure them here.
  } = useSubmissionHandlers(adaptedUser, employees, overtimeRequests, setOvertimeRequests);
  
  // Import approval handlers
  const {
    approveOvertimeRequest: hookApproveOvertimeRequest,
    rejectOvertimeRequest: hookRejectOvertimeRequest,
    approveOvertimeRequestAsVP: hookApproveOvertimeRequestAsVP
  } = useApprovalHandlers(adaptedUser, setOvertimeRequests)
  
  // Use the destructured handler directly

  /**
   * Delete a notification
   */
  // Removed unused local deleteNotification function as it is provided via context.

  // Create the context value with all our functions and values
  const contextValue = useMemo(() => {
    const isPendingApproval = false;
    return {
      // Notification handlers
      deleteNotification: async (id: string): Promise<void> => {
        try {
          await NotificationService.deleteNotification(id);
          toast.success('Notification deleted successfully');
          refreshRequests();
        } catch (error) {
          console.error('Error deleting notification:', error);
          toast.error('Failed to delete notification');
        }
      },
      markNotificationAsRead: async (id: string): Promise<void> => {
        try {
          await NotificationService.markAsRead(id);
          toast.success('Notification marked as read');
          refreshRequests();
        } catch (error) {
          console.error('Error marking notification as read:', error);
          toast.error('Failed to mark notification as read');
        }
      },
      // Overtime request handlers
      submitOvertimeRequest,
      // Add submitDepartmentOvertimeRequest, prepareOvertimeRequest, submitPendingRequest to context
      submitDepartmentOvertimeRequest: (
  employeeId: string,
  requests: Array<Omit<OvertimeRequest, 'id' | 'status' | 'submittedAt' | 'submittedById' | 'submittedByName'>>
) => submitDepartmentOvertimeRequest(adaptedUser, employees, overtimeRequests, setOvertimeRequests, requests),
      // TODO: Replace any with correct types. If prepareOvertimeRequest and submitPendingRequest are available, wire them similarly:
      prepareOvertimeRequest: async () => { console.warn('prepareOvertimeRequest not implemented'); return false; },
      submitPendingRequest: async () => { console.warn('submitPendingRequest not implemented'); return false; },
      approveOvertimeRequest: hookApproveOvertimeRequest,
      rejectOvertimeRequest: hookRejectOvertimeRequest,
      approveOvertimeRequestAsVP: hookApproveOvertimeRequestAsVP,
      refreshRequests,
      // Data and state
      overtimeRequests,
      employees,
      loading,
      error,
      user,
      shifts,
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
      getAllRequests,
      getShifts,
      checkEmployeeOvertimeEligibility,
      isPendingApproval,
      isLoading: loading,
    };
  }, [
    overtimeRequests,
    employees,
    loading,
    error,
    user,
    shifts,
    submitOvertimeRequest,
    hookApproveOvertimeRequest,
    hookRejectOvertimeRequest,
    refreshRequests,
    hookApproveOvertimeRequestAsVP,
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
    getAllRequests,
    
    checkEmployeeOvertimeEligibility,
    getEmployeeMonthlyOvertimeHours,
    getAnalyticsSummary,
    getShifts,
    adaptedUser,
    setOvertimeRequests
  ]);

  return (
    <OvertimeContext.Provider value={contextValue}>
      {children}
    </OvertimeContext.Provider>
  );
}
import React, { ReactNode, useMemo, useCallback, useState } from 'react'
import { supabase } from '@/integrations/supabase/client'
import type { OvertimeRequest } from '@/types/supabase-types'
import { OvertimeContext, OVERTIME_CONTEXT_TEST } from './OvertimeContext'
import { useAuth } from '@/contexts/auth'
logger.log('OVERTIME_CONTEXT_TEST', OVERTIME_CONTEXT_TEST);

import { useOvertimeData } from './hooks/useOvertimeData'
import { useApprovalHandlers } from './hooks/useApprovalHandlers'
import { useSubmissionHandlers } from './hooks/useSubmissionHandlers'

import { useShifts } from './hooks/useShifts'
import { useAnalytics } from './hooks/useAnalytics'
import { useEligibilityCheck } from './hooks/useEligibilityCheck'

import { userProfileToUser } from '@/utils/typeAdapters'
import { toast } from 'sonner'
import { NotificationService } from '@/services/notificationService'
import { submitDepartmentOvertimeRequest } from './utils/requestHandlers'
import { logger } from '@/utils/logger';

export function OvertimeProvider({ children }: { children: ReactNode }): JSX.Element {
  const [loading, setLoading] = useState(false);
  const { 
    overtimeRequests, 
    setOvertimeRequests, 
    employees, 
    shifts: defaultShifts, 
    error,
    getOvertimeRequestById,
    getUserRequests,
    getPendingRequests,
    getDepartmentRequests,
    getDashboardStats,
    getOvertimeByDepartment,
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
  const { getAnalyticsSummary, getEmployeeMonthlyOvertimeHours, getOvertimeTrend } = useAnalytics(overtimeRequests, undefined)
// TODO: Replace 'undefined' with the correct user if available
  const { checkEmployeeOvertimeEligibility } = useEligibilityCheck(overtimeRequests)
  const refreshRequests = useCallback(async (): Promise<void> => {
    try {
      setLoading(true);
      logger.log('Directly fetching overtime requests without throttling');
      
      // Direct query without throttling for critical functionality
      const { data, error } = await supabase
        .from('overtime_requests')
        .select('*');
        
      if (error) {
        logger.error('Database error:', error);
        throw error;
      }

      logger.log(`Successfully fetched ${data?.length || 0} overtime requests`);
      setOvertimeRequests(data || []);
    } catch (error) {
      logger.error('Error fetching overtime requests:', error);
      toast.error('Failed to load overtime requests');
    } finally {
      setLoading(false);
    }
  }, [setOvertimeRequests]);
  
  // Get the current authenticated user from the auth context
  const { user: authUser } = useAuth();
  
  // Prepare user for submission and approval handlers
  const adaptedUser = userProfileToUser(authUser)
  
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
          logger.error('Error deleting notification:', error);
          toast.error('Failed to delete notification');
        }
      },
      markNotificationAsRead: async (id: string): Promise<void> => {
        try {
          await NotificationService.markAsRead(id);
          toast.success('Notification marked as read');
          refreshRequests();
        } catch (error) {
          logger.error('Error marking notification as read:', error);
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
      prepareOvertimeRequest: async () => { logger.warn('prepareOvertimeRequest not implemented'); return false; },
      submitPendingRequest: async () => { logger.warn('submitPendingRequest not implemented'); return false; },
      approveOvertimeRequest: hookApproveOvertimeRequest,
      rejectOvertimeRequest: hookRejectOvertimeRequest,
      approveOvertimeRequestAsVP: hookApproveOvertimeRequestAsVP,
      refreshRequests,
      // Data and state
      overtimeRequests,
      employees,
      loading,
      error,
      user: null,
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
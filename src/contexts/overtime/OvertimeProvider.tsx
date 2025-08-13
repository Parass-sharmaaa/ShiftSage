import React, { ReactNode, useMemo, useCallback, useState, useEffect } from 'react'
import type { OvertimeRequest } from '@/types/supabase-types'
import { OvertimeContext } from './OvertimeContext'
import { useAuth } from '@/contexts/auth'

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
import logger from '@/lib/logger'
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export function OvertimeProvider({ children }: { children: ReactNode }): JSX.Element {
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();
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
  const refreshRequests = useCallback(async (): Promise<boolean> => {
    try {
      setLoading(true);
      logger.error('Refreshing overtime requests');
      
      // Invalidate and immediately refetch
      await queryClient.invalidateQueries({ queryKey: ['overtime_requests'] });
      await queryClient.refetchQueries({ queryKey: ['overtime_requests'] });
      
      return true;
    } catch (error) {
      logger.error('Error refreshing overtime requests:', error);
      toast.error('Failed to refresh overtime requests');
      return false;
    } finally {
      setLoading(false);
    }
  }, [queryClient]);
  
  // Get the current authenticated user from the auth context
  const { user: authUser } = useAuth();
  
  // Prefetch data on login: justification reasons, company holidays, recent unique employees by OT
  useEffect(() => {
    let cancelled = false;
    const prefetchOnLogin = async () => {
      try {
        if (!authUser?.companyId) return;
        const companyId = authUser.companyId;
        
        // Prefetch justification reasons
        queryClient.prefetchQuery({
          queryKey: ['overtime_reasons'],
          queryFn: async () => {
            const { data, error } = await supabase
              .from('overtime_reasons')
              .select('*')
              .order('main_title', { ascending: true })
              .order('reason', { ascending: true });
            if (error) throw error;
            return data || [];
          },
          staleTime: 10 * 60 * 1000,
        });
        
        // Prefetch holidays for this company
        queryClient.prefetchQuery({
          queryKey: ['companyHolidays', companyId],
          queryFn: async () => {
            const { data, error } = await supabase
              .from('holidays')
              .select('*')
              .eq('company_id', companyId)
              .eq('is_public', true);
            if (error) throw error;
            return data || [];
          },
          staleTime: 60 * 60 * 1000,
        });
        
        // Prefetch recent unique employees based on latest overtime requests
        queryClient.prefetchQuery({
          queryKey: ['recentOTEmployees', companyId],
          queryFn: async () => {
            const { data, error } = await supabase
              .from('overtime_requests')
              .select('employee_id, employee_name, submitted_at, employees!overtime_requests_employee_id_fkey(company_id)')
              .eq('employees.company_id', companyId)
              .order('submitted_at', { ascending: false })
              .limit(100);
            if (error) throw error;
            const uniqueMap = new Map<string, { employee_id: string; employee_name: string | null }>();
            (data || []).forEach((row: { employee_id?: string; employee_name?: string | null }) => {
              const id = row.employee_id as string;
              if (id && !uniqueMap.has(id)) {
                uniqueMap.set(id, { employee_id: id, employee_name: row.employee_name || null });
              }
            });
            return Array.from(uniqueMap.values());
          },
          staleTime: 30 * 60 * 1000,
        });
      } catch (err) {
        if (!cancelled) {
          logger.error('[OvertimeProvider] Prefetch on login failed', err);
        }
      }
    };
    prefetchOnLogin();
    return () => { cancelled = true; };
  }, [authUser?.companyId, queryClient]);
  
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
  } = useApprovalHandlers(
    adaptedUser, 
    setOvertimeRequests,
    refreshRequests // Pass the refresh function
  )
  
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
      prepareOvertimeRequest: async () => { logger.error('prepareOvertimeRequest not implemented'); return false; },
      submitPendingRequest: async () => { logger.error('submitPendingRequest not implemented'); return false; },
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
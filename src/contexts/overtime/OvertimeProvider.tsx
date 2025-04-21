import React, { createContext, ReactNode, useMemo, useState } from 'react'
import { OvertimeContextType, PendingRequestType } from './OvertimeContextTypes'
import { useOvertimeData } from './hooks/useOvertimeData'
import { useApprovalHandlers } from './hooks/useApprovalHandlers'
import { useSubmissionHandlers } from './hooks/useSubmissionHandlers'
import { useRealtimeSubscriptions } from './hooks/useRealtimeSubscriptions'
import { useShifts } from './hooks/useShifts'
import { useAnalytics } from './hooks/useAnalytics'
import { useEligibilityCheck } from './hooks/useEligibilityCheck'
import { useRequestsFetching } from './hooks/useRequestsFetching'
import { userProfileToUser } from '@/utils/typeAdapters'
import { User, OvertimeRequest } from '@/types'
import { toast } from 'sonner'
import { NotificationService } from '@/services/notificationService'

// Original context type
export type { OvertimeContextType };

export function OvertimeProvider({ children }: { children: ReactNode }) {
  // Import base overtime data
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
    checkEmployeeOvertimeEligibility: baseCheckEligibility,
    getDepartmentEmployees,
    getAllEmployees,
    getAllRequests
  } = useOvertimeData()
  
  // Use our new hooks
  const { shifts, getShifts } = useShifts(defaultShifts)
  const { getAnalyticsSummary, getEmployeeMonthlyOvertimeHours } = useAnalytics(overtimeRequests, user)
  const { checkEmployeeOvertimeEligibility } = useEligibilityCheck(overtimeRequests)
  const { fetchRequestsFromDB, refreshRequests } = useRequestsFetching(setOvertimeRequests, baseRefreshRequests)
  
  // Setup real-time subscriptions
  const { realTimeEnabled } = useRealtimeSubscriptions(refreshRequests)
  
  // Prepare user for submission and approval handlers
  const adaptedUser = userProfileToUser(user)
  
  // Import submission handlers 
  const {
    submitOvertimeRequest: hookSubmitOvertimeRequest,
  } = useSubmissionHandlers(adaptedUser, employees, overtimeRequests, setOvertimeRequests)
  
  // Import approval handlers
  const {
    approveOvertimeRequest: hookApproveOvertimeRequest,
    rejectOvertimeRequest: hookRejectOvertimeRequest,
    approveOvertimeRequestAsVP: hookApproveOvertimeRequestAsVP
  } = useApprovalHandlers(adaptedUser, setOvertimeRequests)
  
  // Create the submitOvertimeRequest function
  const submitOvertimeRequest = async (employeeId: string, request: any): Promise<boolean> => {
    return hookSubmitOvertimeRequest(employeeId, request)
  }

  /**
   * Delete a notification
   */
  const deleteNotification = async (id: string): Promise<void> => {
    try {
      await NotificationService.deleteNotification(id);
      toast.success('Notification deleted successfully');
      // Refresh notifications handled by refresh of data
      refreshRequests();
    } catch (error) {
      console.error('Error deleting notification:', error);
      toast.error('Failed to delete notification');
    }
  };

  // Placeholder notification functions
  const fetchUserNotifications = async (): Promise<any[]> => {
    return [];
  }

  const markNotificationAsRead = async (id: string): Promise<void> => {
    try {
      await NotificationService.markAsRead(id);
      toast.success('Notification marked as read');
      refreshRequests();
    } catch (error) {
      console.error('Error marking notification as read:', error);
      toast.error('Failed to mark notification as read');
    }
  }

  // Stub for direct overtime hours submission
  const submitDirectOvertimeHours = async (props: any): Promise<any> => {
    console.log('Submitting direct overtime hours:', props);
    return { success: true };
  }

  // Stub for delete overtime request
  const deleteOvertimeRequest = async (id: string): Promise<void> => {
    console.log('Deleting overtime request:', id);
  }

  // Use analytics handlers for fetching analytics data
  const fetchAnalytics = async (timeframe: string, department?: string): Promise<any[]> => {
    // This would be implemented with real analytics fetching logic
    return [];
  };
  
  const fetchOvertimeTrends = async (timeframe: string): Promise<any> => {
    // Implementation would come from a real analytics handler
    return {};
  };
  
  const fetchDepartmentComparison = async (): Promise<any> => {
    // Implementation would come from a real analytics handler
    return {};
  };
  
  const fetchThresholdAlerts = async (): Promise<any> => {
    // Implementation would come from a real analytics handler
    return {};
  };
  
  const fetchEmployeeShifts = async (
    employeeId: string, 
    startDate: string, 
    endDate: string
  ): Promise<any[]> => {
    // Implementation would fetch employee shift data
    return [];
  };

  // Stubs for approval handlers
  const fetchOvertimeApprovals = async (params?: { page?: number; pageSize?: number }): Promise<any> => {
    return { data: [], total: 0 };
  };
  
  const fetchPendingApprovals = async (managerId: string): Promise<any[]> => {
    return [];
  };

  const submitDepartmentOvertimeRequest = async (employeeId: string, requests: any[]): Promise<boolean> => {
    // Placeholder implementation
    return true;
  };

  const prepareOvertimeRequest = async (employeeId: string, requestData: any): Promise<boolean> => {
    // Placeholder implementation
    return true;
  };

  const submitPendingRequest = async (): Promise<boolean> => {
    // Placeholder implementation
    return true;
  };

  const isPendingApproval = false; // Placeholder value

  // Create the context value with all our functions and values
  const contextValue = useMemo(() => ({
    overtimeRequests,
    employees,
    loading,
    error,
    user,
    shifts,
    submitOvertimeRequest,
    submitDepartmentOvertimeRequest,
    prepareOvertimeRequest,
    submitPendingRequest,
    isPendingApproval,
    approveOvertimeRequest: hookApproveOvertimeRequest,
    rejectOvertimeRequest: hookRejectOvertimeRequest,
    refreshRequests,
    approveOvertimeRequestAsVP: hookApproveOvertimeRequestAsVP,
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
    checkEmployeeOvertimeEligibility,
    getAllRequests,
    realTimeEnabled,
    fetchOvertimeApprovals,
    fetchPendingApprovals,
    fetchUserNotifications,
    markNotificationAsRead,
    deleteNotification,
    fetchAnalytics,
    fetchOvertimeTrends,
    fetchDepartmentComparison,
    fetchThresholdAlerts,
    fetchEmployeeShifts,
    isLoading: loading,
  }), [
    overtimeRequests,
    employees,
    loading,
    error,
    user,
    shifts,
    hookSubmitOvertimeRequest,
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
    realTimeEnabled,
    checkEmployeeOvertimeEligibility,
    getEmployeeMonthlyOvertimeHours
  ])

  return (
    <OvertimeContext.Provider value={contextValue}>
      {children}
    </OvertimeContext.Provider>
  )
}

// Define the type for the context
export interface OvertimeContextProps extends OvertimeContextType {
  isLoading: boolean;
  fetchOvertimeRequests?: () => Promise<void>;
  fetchEmployees?: () => Promise<void>;
  submitDirectOvertimeHours?: (props: any) => Promise<any>; 
  deleteOvertimeRequest?: (id: string) => Promise<void>;
  approveOvertimeRequest: (id: string, approverNotes: string) => Promise<boolean>;
  rejectOvertimeRequest: (id: string, approverNotes: string) => Promise<boolean>;
  fetchEmployeeShifts?: (employeeId: string, startDate: string, endDate: string) => Promise<any[]>;
  fetchOvertimeApprovals?: (params?: { page?: number; pageSize?: number }) => Promise<any>;
  fetchPendingApprovals?: (managerId: string) => Promise<any>;
  fetchAnalytics?: (timeframe: string, department?: string) => Promise<any[]>;
  fetchOvertimeTrends?: (timeframe: string) => Promise<any>;
  fetchDepartmentComparison?: () => Promise<any>;
  fetchThresholdAlerts?: () => Promise<any>;
  fetchUserNotifications?: () => Promise<any[]>;
  markNotificationAsRead?: (id: string) => Promise<void>;
  deleteNotification?: (id: string) => Promise<void>;
}

// Use the existing context with updated type
export const OvertimeContext = createContext<OvertimeContextProps>({} as OvertimeContextProps);

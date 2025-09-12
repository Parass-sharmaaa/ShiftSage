import { useMemo } from 'react';
import { useOvertime } from '@/contexts/overtime/useOvertime';
import { OvertimeStatus } from '@/types/enums';

// Mock analytics summary hook
export const useAnalyticsSummary = () => {
  const { overtimeRequests, employees } = useOvertime();
  
  return useMemo(() => {
    if (!overtimeRequests?.length) {
      return {
        totalRequests: 0,
        totalHours: 0,
        approvedRequests: 0,
        rejectedRequests: 0,
        pendingRequests: 0,
        isLoading: false
      };
    }

    const totalRequests = overtimeRequests.length;
    const approvedRequests = overtimeRequests.filter(req => req.status === OvertimeStatus.APPROVED).length;
    const rejectedRequests = overtimeRequests.filter(req => req.status === OvertimeStatus.REJECTED).length;
    const pendingRequests = overtimeRequests.filter(req => 
      req.status === OvertimeStatus.PENDING || req.status === OvertimeStatus.PENDING_VP_APPROVAL || req.status === OvertimeStatus.PENDING_DH_APPROVAL
    ).length;
    
    const totalHours = overtimeRequests
      .filter(req => req.status === OvertimeStatus.APPROVED)
      .reduce((sum, req) => sum + (req.hours || 0), 0);

    return {
      totalRequests,
      totalHours,
      approvedRequests,
      rejectedRequests,
      pendingRequests,
      isLoading: false
    };
  }, [overtimeRequests]);
};

// Mock department comparison hook
export const useDepartmentComparison = () => {
  const { overtimeRequests, employees } = useOvertime();
  
  return useMemo(() => {
    if (!overtimeRequests?.length || !employees?.length) {
      return { data: [], isLoading: false };
    }

    const departmentData = employees.reduce((acc, emp) => {
      const dept = emp.department || 'Unassigned';
      if (!acc[dept]) {
        acc[dept] = { department: dept, hours: 0, employees: 0 };
      }
      return acc;
    }, {} as Record<string, any>);

    overtimeRequests
      .filter(req => req.status === OvertimeStatus.APPROVED)
      .forEach(req => {
        const dept = req.department || 'Unassigned';
        if (departmentData[dept]) {
          departmentData[dept].hours += req.hours || 0;
          departmentData[dept].employees += 1;
        }
      });

    return {
      data: Object.values(departmentData),
      isLoading: false
    };
  }, [overtimeRequests, employees]);
};

// Mock monthly overtime data hook
export const useMonthlyOvertimeData = () => {
  const { overtimeRequests } = useOvertime();
  
  return useMemo(() => {
    if (!overtimeRequests?.length) {
      return { data: [], isLoading: false };
    }

    const monthlyData = overtimeRequests
      .filter(req => req.status === OvertimeStatus.APPROVED)
      .reduce((acc, req) => {
        const date = new Date(req.date || req.submittedAt || req.submitted_at);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        
        if (!acc[monthKey]) {
          acc[monthKey] = { month: monthKey, hours: 0, requests: 0 };
        }
        
        acc[monthKey].hours += req.hours || 0;
        acc[monthKey].requests += 1;
        
        return acc;
      }, {} as Record<string, any>);

    return {
      data: Object.values(monthlyData).sort((a: any, b: any) => a.month.localeCompare(b.month)),
      isLoading: false
    };
  }, [overtimeRequests]);
};

// Mock approval status data hook
export const useApprovalStatusData = () => {
  const { overtimeRequests } = useOvertime();
  
  return useMemo(() => {
    if (!overtimeRequests?.length) {
      return { data: [], isLoading: false };
    }

    const statusCounts = overtimeRequests.reduce((acc, req) => {
      const status = req.status === OvertimeStatus.APPROVED ? 'Approved' : 
                   req.status === OvertimeStatus.REJECTED ? 'Rejected' : 'Pending';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const total = overtimeRequests.length;
    const data = Object.entries(statusCounts).map(([status, count]) => ({
      status,
      count,
      percentage: ((count / total) * 100).toFixed(1)
    }));

    return {
      data,
      isLoading: false
    };
  }, [overtimeRequests]);
};

// Mock analytics data hook
export const useAnalyticsData = () => {
  const { overtimeRequests, employees } = useOvertime();
  
  return useMemo(() => {
    if (!overtimeRequests?.length) {
      return {
        requests: [],
        employees: [],
        isLoading: false
      };
    }

    return {
      requests: overtimeRequests,
      employees: employees || [],
      isLoading: false
    };
  }, [overtimeRequests, employees]);
};

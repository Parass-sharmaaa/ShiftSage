import { useState, useEffect, useCallback, useRef } from "react"
import { useAuth } from "@/contexts/auth"
import { OvertimeRequest, User } from "@/types"
import { supabase } from "@/integrations/supabase/client"

import { toast } from "sonner"
import { formatEmployeeName } from '@/utils/supabaseHelpers'
import logger from '@/lib/logger';

// Define a reason structure
interface OvertimeReason {
  main_title: string;
  reason: string | null;
}

/**
 * Base hook for overtime data fetching and state management
 */
export const useOvertimeBase = () => {
  const [overtimeRequests, setOvertimeRequests] = useState<OvertimeRequest[]>([])
  const [employees, setEmployees] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { user } = useAuth()
  
  const fetchOvertimeRequests = useCallback(async () => {
    setLoading(true)
    setError(null)
    
    try {
      if (!user?.id) {
        setError("User ID is missing")
        return
      }
      
      const { data, error } = await supabase
        .from('overtime_requests')
        .select(`
          *,
          overtime_reasons!justification(
            main_title,
            reason
          )
        `)
        .order('submitted_at', { ascending: false })
      
      if (error) throw error
      
      const formattedRequests = data.map(req => ({
        ...req,
        employeeId: req.employee_id,
        employeeName: req.employee_name,
        startTime: req.start_time,
        endTime: req.end_time,
        submittedAt: req.submitted_at,
        updatedAt: req.updated_at,
        vpApprovalRequired: req.vp_approval_required,
        approverId: req.approver_id,
        approverName: req.approver_name,
        approverComment: req.approver_comment,
        justification_text: (() => {
          // Extract justification text - prioritize reason column
          if (req.overtime_reasons) {
            if (Array.isArray(req.overtime_reasons) && req.overtime_reasons.length > 0) {
              // Handle array format (inner join)
              return req.overtime_reasons[0].reason || req.overtime_reasons[0].main_title || 'Unknown reason';
            } else if (typeof req.overtime_reasons === 'object' && req.overtime_reasons !== null) {
              // Handle object format (regular join)
              const reasonObj = req.overtime_reasons as OvertimeReason;
              return reasonObj.reason || reasonObj.main_title || 'Unknown reason';
            }
          }
          return 'Unknown reason';
        })()
      }))
      
      setOvertimeRequests(formattedRequests)
      
    } catch {
      setError("Failed to fetch overtime requests")
    } finally {
      setLoading(false)
    }
  }, [user?.id])
  
  const fetchEmployees = useCallback(async () => {
    try {
      // Skip fetching if no user is authenticated
      if (!user) {
        logger.error('[useOvertimeBase] No user available, skipping employee fetch');
        setEmployees([]);
        return;
      }
      
      setLoading(true);
      logger.info('[useOvertimeBase] Fetching employees from Supabase');
      
      // Direct query to Supabase without any filters to ensure we get all employees
      const { data, error } = await supabase
        .from('employees')
        .select("*");
      
      if (error) {
        logger.error('[useOvertimeBase] Supabase error fetching employees:', { error });
        toast.error(`Failed to load employees: ${error.message}`);
        setError("Failed to fetch employees");
        setEmployees([]);
        return;
      }
      
      logger.info(`[useOvertimeBase] Successfully fetched ${data?.length || 0} employees from Supabase`);
      
      if (!data || data.length === 0) {
        logger.error('[useOvertimeBase] No employees found in database');
        setEmployees([]);
        return;
      }
      
      // Format employee data for the dropdown
      const formattedEmployees = data.map((emp) => ({
        id: emp.id,
        value: emp.id,
        label: formatEmployeeName(emp),
        name: formatEmployeeName(emp),
        email: emp.email,
        firstName: emp.first_name,
        lastName: emp.last_name,
        department: emp.department,
        role: emp.role || "employee",
        position: emp.position,
        workerType: emp.worker_type,
        shift: emp.shift,
        companyId: emp.company_id,
        companyName: emp.company_name,
        status: emp.status,
        residency: emp.residency
      }));
      
      logger.info(`[useOvertimeBase] Formatted ${formattedEmployees.length} employees for UI`);
      setEmployees(formattedEmployees);
      
      // Log the first employee for debugging
      if (formattedEmployees.length > 0) {
        logger.info('[useOvertimeBase] Sample employee:', formattedEmployees[0]);
      }
    } catch (error) {
      logger.error('[useOvertimeBase] Error fetching employees:', { error });
      toast.error("Failed to load employees. Please refresh the page.");
      setError("Error loading employees");
      setEmployees([]);
    } finally {
      setLoading(false);
    }
  }, [user])
  
  const getAllEmployees = async () => {
    try {
      logger.info('[useOvertimeBase] Fetching all employees directly');
      
      // Direct query to get all employees
      const { data, error } = await supabase
        .from('employees')
        .select("*");
      
      if (error) {
        logger.error('[useOvertimeBase] Error fetching all employees:', { error });
        toast.error('Failed to load employees');
        return [];
      }
      
      logger.info(`[useOvertimeBase] Found ${data?.length || 0} total employees`);
      
      // Format employee data for the dropdown
      const formattedEmployees = data?.map((emp) => ({
        id: emp.id,
        value: emp.id,
        label: formatEmployeeName(emp),
        name: formatEmployeeName(emp),
        email: emp.email,
        firstName: emp.first_name,
        lastName: emp.last_name,
        department: emp.department,
        role: emp.role || "employee",
        position: emp.position,
        workerType: emp.worker_type,
        shift: emp.shift,
        companyId: emp.company_id,
        companyName: emp.company_name,
        status: emp.status,
        residency: emp.residency
      })) || [];
      
      return formattedEmployees;
    } catch (error) {
      logger.error('[useOvertimeBase] Error in getAllEmployees:', { error });
      toast.error('Failed to load employees');
      return [];
    }
  }
  
  const getDepartmentEmployees = async (department: string) => {
    try {
      logger.info(`[useOvertimeBase] Fetching employees for department: ${department}`);
      
      // Direct query to get employees for a specific department
      const { data, error } = await supabase
        .from('employees')
        .select("*")
        .eq("department", department);
      
      if (error) {
        logger.error(`[useOvertimeBase] Error fetching department employees:`, { error });
        toast.error(`Failed to load department employees`);
        return [];
      }
      
      logger.info(`[useOvertimeBase] Found ${data?.length || 0} employees in department ${department}`);
      
      // Format employee data for the dropdown
      const formattedEmployees = data?.map((emp) => ({
        id: emp.id,
        value: emp.id,
        label: formatEmployeeName(emp),
        name: formatEmployeeName(emp),
        email: emp.email,
        firstName: emp.first_name,
        lastName: emp.last_name,
        department: emp.department,
        role: emp.role || "employee",
        position: emp.position,
        workerType: emp.worker_type,
        shift: emp.shift,
        companyId: emp.company_id,
        companyName: emp.company_name,
        status: emp.status,
        residency: emp.residency
      })) || [];
      
      return formattedEmployees;
    } catch (error) {
      logger.error(`[useOvertimeBase] Error in getDepartmentEmployees:`, { error });
      toast.error(`Failed to load department employees`);
      return [];
    }
  }
  
  const refreshRequests = async () => {
    await fetchOvertimeRequests()
  }
  
  // Use a ref to track if initial data has been loaded
  const initialLoadRef = useRef(false);
  
  useEffect(() => {
    // Only fetch data if we have a user and haven't loaded initial data
    if (user && !initialLoadRef.current) {
      logger.info('[useOvertimeBase] Initial data load triggered', { userId: user.id });
      
      // Set flag immediately to prevent duplicate loading
      initialLoadRef.current = true;
      
      // Fetch data with optimized sequencing to avoid overwhelming Supabase
      const loadData = async () => {
        try {
          await fetchEmployees();
          
          // Use requestIdleCallback for better performance instead of setTimeout
          if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
            window.requestIdleCallback(async () => {
              try {
                await fetchOvertimeRequests();
                logger.info('[useOvertimeBase] Initial data load completed successfully');
              } catch (error) {
                logger.error('[useOvertimeBase] Error loading overtime requests:', error);
                toast.error('Failed to load overtime data. Please refresh the page.');
                initialLoadRef.current = false;
              }
            }, { timeout: 300 });
          } else {
            // Fallback for browsers without requestIdleCallback
            const timeoutId = setTimeout(async () => {
              try {
                await fetchOvertimeRequests();
                logger.info('[useOvertimeBase] Initial data load completed successfully');
              } catch (error) {
                logger.error('[useOvertimeBase] Error loading overtime requests:', error);
                toast.error('Failed to load overtime data. Please refresh the page.');
                initialLoadRef.current = false;
              }
            }, 300);
            
            // Cleanup function to prevent memory leaks
            return () => clearTimeout(timeoutId);
          }
        } catch (error) {
          logger.error('[useOvertimeBase] Error during initial employee load:', error);
          toast.error('Failed to load application data. Please refresh the page.');
          // Reset the flag so we can try again if needed
          initialLoadRef.current = false;
        }
      };
      
      loadData();
    }
  }, [user, fetchEmployees, fetchOvertimeRequests]);
  
  return {
    overtimeRequests,
    setOvertimeRequests,
    employees,
    loading,
    error,
    refreshRequests,
    user,
    getAllEmployees,
    getDepartmentEmployees,
    fetchEmployees,
  }
}
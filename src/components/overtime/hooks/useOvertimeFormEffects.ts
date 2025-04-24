import { useEffect, useCallback, useRef, useMemo } from "react"
import { User, Shift } from "@/types"
import { useOvertime } from "@/contexts/overtime/useOvertime"
import { useEmployees } from "@/contexts/employees"
import { toast } from "sonner"
import { logger } from '@/utils/logger';
import { useLocation } from 'react-router-dom';


interface UseOvertimeFormEffectsProps {
  selectedShift?: string;
  user: User | null;
  selectedEmployeeId: string;
  hours: string;
  shifts: Shift[];
  startTime: string;
  endTime: string;
  setEmployees: (employees: User[]) => void;
  setShifts: (shifts: Shift[]) => void;
  setHours: (hours: string) => void;
  setRequiresSuperAdminApproval: (requires: boolean) => void;
}

export function useOvertimeFormEffects({
  user,
  selectedEmployeeId,
  hours,
  
  startTime,
  endTime,
  setEmployees,
  setShifts,
  setHours,
  setRequiresSuperAdminApproval
}: UseOvertimeFormEffectsProps) {
  const { 
    getDepartmentEmployees, 
    getAllEmployees, 
    getShifts,
    checkEmployeeOvertimeEligibility
  } = useOvertime()

  // Load employees and shifts when component mounts
  // Use a ref to ensure this only runs once per user
  const dataLoadedRef = useRef(false);
  
  // Use the centralized employees context
  const { employees: contextEmployees, getEmployeesByDepartment } = useEmployees();
  
  // Store the dependencies directly without using a callback or memo
  const deps = {
    user,
    getDepartmentEmployees,
    getShifts,
    setEmployees,
    setShifts
  };
  
  useEffect(() => {
    
    let mounted = true;
    
    // Only load data if we haven't already loaded it for this user
    if (dataLoadedRef.current && user?.id) {
      return;
    }
    
    const loadEmployeesAndShifts = async () => {
      try {
        logger.log('[useOvertimeFormEffects] Loading employees and shifts from centralized context');
        
        if (!user) {
          logger.warn('[useOvertimeFormEffects] No user available, skipping employee fetch');
          return;
        }
        
        // Set this flag immediately to prevent duplicate loads
        dataLoadedRef.current = true;
        
        // Get employees from the centralized context based on user role
        let employeesToUse: User[] = [];
        
        if (user.role === 'department_head' && user.department) {
          logger.log(`[useOvertimeFormEffects] Getting employees for department: ${user.department}`);
          employeesToUse = getEmployeesByDepartment(user.department);
          logger.log(`[useOvertimeFormEffects] Got ${employeesToUse.length} department employees from context`);
        } else if (['plant_manager', 'hr', 'super_admin'].includes(user.role)) {
          logger.log('[useOvertimeFormEffects] Using all employees from context');
          employeesToUse = contextEmployees;
          logger.log(`[useOvertimeFormEffects] Got ${employeesToUse.length} employees from context`);
        } else {
          logger.warn(`[useOvertimeFormEffects] User role ${user.role} not handled for employee access`);
        }
        
        if (mounted) {
          // Set employees from the centralized context
          deps.setEmployees(employeesToUse);
          logger.log(`[useOvertimeFormEffects] Set ${employeesToUse.length} employees in form state`);
          console.log('Employees for form:', employeesToUse);
          
          // Fetch shifts
          const availableShifts = await deps.getShifts();
          deps.setShifts(availableShifts);
          logger.log(`[useOvertimeFormEffects] Set ${availableShifts.length} shifts in state`);
        }
      } catch (err) {
        if (mounted) {
          toast.error("Failed to load employee data. Please refresh the page.");
          logger.error('[useOvertimeFormEffects] Error loading form data:', err);
          // Reset the flag so we can try again
          dataLoadedRef.current = false;
        }
      }
    };
    
    loadEmployeesAndShifts();
    
    return () => {
      mounted = false;
    };
  }, [user, contextEmployees, getEmployeesByDepartment, deps.getShifts, deps.setEmployees, deps.setShifts]); // Depend on centralized context
  
  // Calculate hours based on start and end time
  useEffect(() => {
    try {
      if (startTime && endTime) {
        const startHour = parseInt(startTime.split(':')[0]);
        const startMinute = parseInt(startTime.split(':')[1]);
        const endHour = parseInt(endTime.split(':')[0]);
        const endMinute = parseInt(endTime.split(':')[1]);
        
        let hourDiff = endHour - startHour;
        let minuteDiff = endMinute - startMinute;
        
        // Handle overnight 
        if (hourDiff < 0 || (hourDiff === 0 && minuteDiff < 0)) {
          hourDiff += 24;
        }
        
        // Adjust hour difference based on minute difference
        if (minuteDiff < 0) {
          hourDiff -= 1;
          minuteDiff += 60;
        }
        
        // Format hours with one decimal place
        const totalHours = hourDiff + (minuteDiff / 60);
        setHours(totalHours.toFixed(1));
      }
    } catch {
      toast.error("Failed to calculate hours");
    }
  }, [startTime, endTime, setHours]);
  
  // Check eligibility when employee or hours change
  // Memoize checkEligibility to prevent unnecessary reruns
  const checkEligibility = useCallback(async () => {
    try {
      if (!selectedEmployeeId || !hours) return;
      const eligibilityCheck = await checkEmployeeOvertimeEligibility(selectedEmployeeId, parseFloat(hours || "0"));
      setRequiresSuperAdminApproval(!!eligibilityCheck.requiresVPApproval);
    } catch (err) {
      toast.error("Failed to verify overtime eligibility");
      logger.error('[useOvertimeFormEffects] Error checking eligibility:', err);
    }
  }, [selectedEmployeeId, hours, checkEmployeeOvertimeEligibility, setRequiresSuperAdminApproval]);

  useEffect(() => {
    if (selectedEmployeeId && hours) {
      checkEligibility();
    }
  }, [selectedEmployeeId, hours, checkEligibility]);
}

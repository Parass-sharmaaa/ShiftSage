import { useEffect, useCallback, useRef } from "react"
import { User, Shift } from "@/types"
import { useOvertime } from "@/contexts/overtime/useOvertime"
import { useEmployees } from "@/contexts/employees"
import { toast } from "sonner"
import logger from '@/lib/logger';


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
    getShifts,
    checkEmployeeOvertimeEligibility
  } = useOvertime()

  // Load employees and shifts when component mounts
  // Use a ref to ensure this only runs once per user
  const dataLoadedRef = useRef(false);
  
  // Use the centralized employees context
  const { employees: contextEmployees, getEmployeesByDepartment } = useEmployees();
  
  useEffect(() => {
    let mounted = true;
    
    // Only load data if we haven't already loaded it for this user
    if (dataLoadedRef.current && user?.id) {
      return;
    }
    
    // Create deps object inside useEffect to avoid it changing on every render
    const deps = {
      user,
      getDepartmentEmployees,
      getShifts,
      setEmployees,
      setShifts
    };
    
    const loadEmployeesAndShifts = async () => {
      try {
        logger.info('[useOvertimeFormEffects] Loading employees and shifts from centralized context');
        
        if (!user) {
          logger.error('[useOvertimeFormEffects] No user available, skipping employee fetch');
          return;
        }
        
        // Set this flag immediately to prevent duplicate loads
        dataLoadedRef.current = true;
        
        // Get employees from the centralized context based on user role
        let employeesToUse: User[] = [];
        
        if (user.role === 'department_head' && user.department && user.department.length > 0) {
          const primaryDepartment = user.department[0];
          logger.info(`[useOvertimeFormEffects] Getting employees for department: ${primaryDepartment} (Primary for DH with ${user.department.length} depts)`);
          employeesToUse = getEmployeesByDepartment(primaryDepartment);
          logger.info(`[useOvertimeFormEffects] Got ${employeesToUse.length} department employees from context for ${primaryDepartment}`);
        } else if (['plant_manager', 'hr', 'super_admin'].includes(user.role)) {
          logger.info('[useOvertimeFormEffects] Using all employees from context');
          employeesToUse = contextEmployees;
          logger.info(`[useOvertimeFormEffects] Got ${employeesToUse.length} employees from context`);
        } else {
          logger.error(`[useOvertimeFormEffects] User role ${user.role} not handled for employee access`);
        }
        
        if (mounted) {
          // Set employees from the centralized context
          deps.setEmployees(employeesToUse);
          logger.info(`[useOvertimeFormEffects] Set ${employeesToUse.length} employees in form state`);
          logger.debug('Employees for form:', { employees: employeesToUse });
          
          // Fetch shifts
          const availableShifts = await deps.getShifts();
          deps.setShifts(availableShifts);
          logger.info(`[useOvertimeFormEffects] Set ${availableShifts.length} shifts in state`);
        }
      } catch (err) {
        if (mounted) {
          toast.error("Failed to load employee data. Please refresh the page.");
          logger.error('[useOvertimeFormEffects] Error loading form data:', { error: err });
          // Reset the flag so we can try again
          dataLoadedRef.current = false;
        }
      }
    };
    
    loadEmployeesAndShifts();
    
    return () => {
      mounted = false;
    };
  }, [user, contextEmployees, getEmployeesByDepartment, getDepartmentEmployees, getShifts, setEmployees, setShifts]);
  
  // Calculate hours based on start and end time
  useEffect(() => {
    try {
      if (startTime && endTime) {
        // Parse times into 24-hour format
        const [startHourStr, startMinStr] = startTime.split(':');
        const [endHourStr, endMinStr] = endTime.split(':');
        
        const startHour = parseInt(startHourStr);
        const startMinute = parseInt(startMinStr);
        const endHour = parseInt(endHourStr);
        const endMinute = parseInt(endMinStr);
        
        // Calculate total minutes for each time
        const startTotalMinutes = (startHour * 60) + startMinute;
        let endTotalMinutes = (endHour * 60) + endMinute;
        
        // Handle overnight shifts
        if (endTotalMinutes < startTotalMinutes) {
          endTotalMinutes += 24 * 60; // Add 24 hours worth of minutes
        }
        
        // Calculate difference in minutes
        const diffMinutes = endTotalMinutes - startTotalMinutes;
        
        // Convert to hours with one decimal place
        const totalHours = (diffMinutes / 60).toFixed(1);
        
        // Only set hours if it's a positive number
        if (!isNaN(parseFloat(totalHours)) && parseFloat(totalHours) > 0) {
          setHours(totalHours);
        } else {
          setHours('0.0');
        }
      } else {
        setHours('0.0');
      }
    } catch (error) {
      logger.error('Error calculating hours:', { error });
      toast.error("Failed to calculate hours");
      setHours('0.0');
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

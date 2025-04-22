import React, { useEffect, useCallback } from "react"
import { User, Shift } from "@/types"
import { useOvertime } from "@/contexts/overtime/useOvertime"
import { toast } from "sonner"
import { logger } from '@/utils/logger';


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
  // Using a ref to ensure this only runs once per user
  const dataLoadedRef = React.useRef(false);
  
  // Memoize the dependencies to prevent unnecessary re-renders
  const memoizedDeps = React.useMemo(() => ({
    user,
    getDepartmentEmployees,
    getAllEmployees,
    getShifts,
    setEmployees,
    setShifts
  }), [user, getDepartmentEmployees, getAllEmployees, getShifts, setEmployees, setShifts]);
  
  useEffect(() => {
    let mounted = true;
    
    // Skip if we've already loaded data for this user
    if (dataLoadedRef.current) return;
    
    const loadEmployeesAndShifts = async () => {
      try {
        // Set the ref immediately to prevent duplicate calls
        dataLoadedRef.current = true;
        
        const { user, getDepartmentEmployees, getAllEmployees, getShifts, setEmployees, setShifts } = memoizedDeps;
        
        if (user && mounted) {
          let fetchedEmployees: User[] = [];
          if (user.role === 'department_head' && user.department) {
            fetchedEmployees = await getDepartmentEmployees(user.department);
            if (mounted) {
              setEmployees(fetchedEmployees);
            }
          } else if (user.role === 'plant_manager' || user.role === 'super_admin') {
            fetchedEmployees = await getAllEmployees();
            setEmployees(fetchedEmployees);
          }
          if (mounted) {
            const availableShifts = await getShifts();
            setShifts(availableShifts);
          }
        }
      } catch (err) {
        if (mounted) {
          toast.error("Failed to load form data");
          logger.error('[useOvertimeFormEffects] Error loading form data:', err);
        }
      }
    };
    
    loadEmployeesAndShifts();
    
    return () => {
      mounted = false;
    };
  }, [memoizedDeps]); // Only depend on memoized dependencies
  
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

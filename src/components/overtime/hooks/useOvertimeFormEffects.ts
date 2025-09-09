import { useEffect, useCallback, useRef } from "react"
import { User, Shift } from "@/types"
import { useOvertime } from "@/contexts/overtime/useOvertime"
import { useEmployees } from "@/contexts/employees"
import { toast } from "sonner"
import { UserRole } from "@/types/enums";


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
        
        if (!user) {
          return;
        }
        
        // Set this flag immediately to prevent duplicate loads
        dataLoadedRef.current = true;
        
        // Get employees from the centralized context based on user role
        let employeesToUse: User[] = [];
        
        if (user.role === UserRole.DEPARTMENT_HEAD && user.department && user.department.length > 0) {
          const primaryDepartment = user.department[0];
          employeesToUse = getEmployeesByDepartment(primaryDepartment);
          
        } else if ([UserRole.PLANT_MANAGER, UserRole.HR, UserRole.SUPER_ADMIN].includes(user.role as UserRole)) {
          employeesToUse = contextEmployees;
          
        } else {
          // no-op for other roles
        }
        
        if (mounted) {
          // Set employees from the centralized context
          deps.setEmployees(employeesToUse);
          
           
          // Fetch shifts
          const availableShifts = await deps.getShifts();
          deps.setShifts(availableShifts);
          
        }
      } catch {
        if (mounted) {
          toast.error("Failed to load employee data. Please refresh the page.");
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
    } catch {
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
    } catch {
      toast.error("Failed to verify overtime eligibility");
    }
  }, [selectedEmployeeId, hours, checkEmployeeOvertimeEligibility, setRequiresSuperAdminApproval]);

  useEffect(() => {
    if (selectedEmployeeId && hours) {
      checkEligibility();
    }
  }, [selectedEmployeeId, hours, checkEligibility]);
}

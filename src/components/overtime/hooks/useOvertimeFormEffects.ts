import { useEffect, useCallback } from "react"
import { User, Shift } from "@/types"
import { useOvertime } from "@/contexts/overtime/useOvertime"
import { toast } from "sonner"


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

  // Load employees and  when component mounts
  useEffect(() => {
    let mounted = true;
    
    const loadEmployeesAndShifts = async () => {
      try {
        if (user && mounted) {
          // Get employees based on user role or department
          let fetchedEmployees: User[] = [];
          if (user.role === 'department_head' && user.department) {
            fetchedEmployees = await getDepartmentEmployees(user.department);
            
            if (mounted) {
              setEmployees(fetchedEmployees);
            }
          } else if (user.role === 'plant_manager' || user.role === 'super_admin') {
            // Plant Manager and Super Admin: All employees
            fetchedEmployees = await getAllEmployees();
            setEmployees(fetchedEmployees);
          }
          
          // Load  only if component is still mounted
          if (mounted) {
            const availableShifts = await getShifts();
            setShifts(availableShifts);
          }
        }
      } catch {
        if (mounted) {
          toast.error("Failed to load form data");
        }
      }
    };
    
    loadEmployeesAndShifts();
    
    return () => {
      mounted = false;
    };
  }, [user, getDepartmentEmployees, getAllEmployees, getShifts, setEmployees, setShifts]); // Added all used dependencies for correctness
  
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
  const checkEligibility = useCallback(async () => {
    try {
      if (!selectedEmployeeId || !hours) return;
      // Properly await the Promise returned by checkEmployeeOvertimeEligibility
      const eligibilityCheck = await checkEmployeeOvertimeEligibility(selectedEmployeeId, parseFloat(hours || "0"));
      // Now we can safely access the properties of the resolved Promise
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

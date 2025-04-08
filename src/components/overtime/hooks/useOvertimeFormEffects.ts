
import { useEffect } from "react"
import { User, Shift } from "@/types"
import { useOvertime } from "@/contexts/overtime"
import { toast } from "sonner"
import { safeErrorLog } from "@/utils/logging"

interface UseOvertimeFormEffectsProps {
  user: User | null;
  selectedEmployeeId: string;
  selectedShift: string;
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
  selectedShift,
  hours,
  shifts,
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
  useEffect(() => {
    const loadEmployeesAndShifts = async () => {
      try {
        if (user) {
          // Get employees based on user role or department
          let fetchedEmployees: User[] = [];
          if (user.role === 'department_head' && user.department) {
            fetchedEmployees = await getDepartmentEmployees(user.department);
            
            // If no employees found in the department, fall back to getting all employees
            if (fetchedEmployees.length === 0) {
              fetchedEmployees = await getAllEmployees();
            }
          } else {
            fetchedEmployees = await getAllEmployees();
          }
          
          setEmployees(fetchedEmployees);
          
          // Load shifts
          const availableShifts = getShifts();
          setShifts(availableShifts);
        }
      } catch (error) {
        safeErrorLog("OvertimeFormEffects", error, "Error loading employees and shifts");
        toast.error("Failed to load form data");
      }
    };
    
    loadEmployeesAndShifts();
  }, [user, getDepartmentEmployees, getAllEmployees, getShifts, setEmployees, setShifts]);
  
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
        
        // Handle overnight shifts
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
    } catch (error) {
      safeErrorLog("OvertimeFormEffects", error, "Error calculating hours");
      toast.error("Failed to calculate hours");
    }
  }, [startTime, endTime, setHours]);
  
  // Check eligibility when employee or hours change
  useEffect(() => {
    if (selectedEmployeeId && hours) {
      checkEligibility();
    }
  }, [selectedEmployeeId, hours]);
  
  const checkEligibility = async () => {
    try {
      if (!selectedEmployeeId || !hours) return;
      
      // Properly await the Promise returned by checkEmployeeOvertimeEligibility
      const eligibilityCheck = await checkEmployeeOvertimeEligibility(selectedEmployeeId, parseFloat(hours || "0"));
      
      // Now we can safely access the properties of the resolved Promise
      setRequiresSuperAdminApproval(!!eligibilityCheck.requiresVPApproval);
    } catch (error) {
      safeErrorLog("OvertimeFormEffects", error, "Error checking eligibility");
      toast.error("Failed to verify overtime eligibility");
    }
  };
}

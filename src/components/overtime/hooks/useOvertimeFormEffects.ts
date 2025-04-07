
import { useEffect } from "react"
import { User, Shift } from "@/types"
import { useOvertime } from "@/contexts/overtime"
import { toast } from "sonner"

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
    try {
      if (user) {
        console.log("Loading employees and shifts for", user.role)
        if (user.role === 'department_head' && user.department) {
          console.log("Loading department employees for", user.department)
          const departmentEmployees = getDepartmentEmployees(user.department)
          setEmployees(departmentEmployees)
        } else {
          console.log("Loading all employees")
          const allEmployees = getAllEmployees()
          setEmployees(allEmployees)
        }
        
        console.log("Loading available shifts")
        const availableShifts = getShifts()
        setShifts(availableShifts)
      }
    } catch (error) {
      console.error("Error loading employees and shifts:", error)
      toast.error("Failed to load form data")
    }
  }, [user, getDepartmentEmployees, getAllEmployees, getShifts, setEmployees, setShifts])
  
  // Calculate hours based on start and end time
  useEffect(() => {
    try {
      if (startTime && endTime) {
        console.log("Calculating hours based on time inputs:", { startTime, endTime })
        
        const startHour = parseInt(startTime.split(':')[0])
        const startMinute = parseInt(startTime.split(':')[1])
        const endHour = parseInt(endTime.split(':')[0])
        const endMinute = parseInt(endTime.split(':')[1])
        
        let hourDiff = endHour - startHour
        let minuteDiff = endMinute - startMinute
        
        // Handle overnight shifts
        if (hourDiff < 0 || (hourDiff === 0 && minuteDiff < 0)) {
          hourDiff += 24
        }
        
        // Adjust hour difference based on minute difference
        if (minuteDiff < 0) {
          hourDiff -= 1
          minuteDiff += 60
        }
        
        // Format hours with one decimal place
        const totalHours = hourDiff + (minuteDiff / 60)
        setHours(totalHours.toFixed(1))
        
        console.log("Calculated hours:", totalHours.toFixed(1))
      }
    } catch (error) {
      console.error("Error calculating hours:", error)
      toast.error("Failed to calculate hours")
    }
  }, [startTime, endTime, setHours])
  
  // Check eligibility when employee or hours change
  useEffect(() => {
    if (selectedEmployeeId && hours) {
      checkEligibility()
    }
  }, [selectedEmployeeId, hours])
  
  const checkEligibility = async () => {
    try {
      if (!selectedEmployeeId || !hours) return
      
      console.log("Checking overtime eligibility for", selectedEmployeeId)
      
      // Properly await the Promise returned by checkEmployeeOvertimeEligibility
      const eligibilityCheck = await checkEmployeeOvertimeEligibility(selectedEmployeeId, parseFloat(hours || "0"))
      console.log("Eligibility check result:", eligibilityCheck)
      
      // Now we can safely access the properties of the resolved Promise
      setRequiresSuperAdminApproval(!!eligibilityCheck.requiresVPApproval)
    } catch (error) {
      console.error("Error checking eligibility:", error)
      toast.error("Failed to verify overtime eligibility")
    }
  }
}


import { useEffect } from "react"
import { User, Shift } from "@/types"
import { useOvertime } from "@/contexts/OvertimeContext"
import { toast } from "sonner"

interface UseOvertimeFormEffectsProps {
  user: User | null;
  selectedEmployeeId: string;
  selectedShift: string;
  hours: string;
  shifts: Shift[];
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
  
  // Update hours when shift changes
  useEffect(() => {
    try {
      if (selectedShift) {
        console.log("Updating hours based on selected shift:", selectedShift)
        const selectedShiftObj = shifts.find(shift => shift.id === selectedShift)
        if (selectedShiftObj) {
          const startHour = parseInt(selectedShiftObj.startTime.split(':')[0])
          const endHour = parseInt(selectedShiftObj.endTime.split(':')[0])
          let calculatedHours = endHour - startHour
          
          if (calculatedHours <= 0) {
            calculatedHours += 24
          }
          
          console.log("Calculated hours:", calculatedHours)
          setHours(calculatedHours.toString())
        }
      }
    } catch (error) {
      console.error("Error updating hours from shift:", error)
      toast.error("Failed to calculate hours")
    }
  }, [selectedShift, shifts, setHours])
  
  // Check eligibility when employee or hours change
  useEffect(() => {
    if (selectedEmployeeId) {
      checkEligibility()
    }
  }, [selectedEmployeeId, selectedShift, hours])
  
  const checkEligibility = () => {
    try {
      if (!selectedEmployeeId || !hours) return
      
      console.log("Checking overtime eligibility for", selectedEmployeeId)
      const eligibilityCheck = checkEmployeeOvertimeEligibility(selectedEmployeeId, parseFloat(hours || "0"))
      console.log("Eligibility check result:", eligibilityCheck)
      setRequiresSuperAdminApproval(!!eligibilityCheck.requiresVPApproval)
    } catch (error) {
      console.error("Error checking eligibility:", error)
      toast.error("Failed to verify overtime eligibility")
    }
  }
}


import { useEffect } from "react"
import { User, Shift } from "@/types"
import { useOvertime } from "@/contexts/OvertimeContext"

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
    if (user) {
      if (user.role === 'department_head' && user.department) {
        const departmentEmployees = getDepartmentEmployees(user.department)
        setEmployees(departmentEmployees)
      } else {
        const allEmployees = getAllEmployees()
        setEmployees(allEmployees)
      }
      
      const availableShifts = getShifts()
      setShifts(availableShifts)
    }
  }, [user, getDepartmentEmployees, getAllEmployees, getShifts, setEmployees, setShifts])
  
  // Update hours when shift changes
  useEffect(() => {
    if (selectedShift) {
      const selectedShiftObj = shifts.find(shift => shift.id === selectedShift)
      if (selectedShiftObj) {
        const startHour = parseInt(selectedShiftObj.startTime.split(':')[0])
        const endHour = parseInt(selectedShiftObj.endTime.split(':')[0])
        let calculatedHours = endHour - startHour
        
        if (calculatedHours <= 0) {
          calculatedHours += 24
        }
        
        setHours(calculatedHours.toString())
      }
    }
  }, [selectedShift, shifts, setHours])
  
  // Check eligibility when employee or hours change
  useEffect(() => {
    if (selectedEmployeeId) {
      checkEligibility()
    }
  }, [selectedEmployeeId, selectedShift, hours])
  
  const checkEligibility = () => {
    if (!selectedEmployeeId || !hours) return
    
    const eligibilityCheck = checkEmployeeOvertimeEligibility(selectedEmployeeId, parseFloat(hours || "0"))
    setRequiresSuperAdminApproval(!!eligibilityCheck.requiresVPApproval)
  }
}

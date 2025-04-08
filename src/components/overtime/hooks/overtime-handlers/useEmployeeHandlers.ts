
import { Shift, User } from "@/types";

export function useEmployeeHandlers(
  setSelectedEmployeeId: (id: string) => void,
  setSelectedEmployeeName: (name: string) => void,
  shifts: Shift[],
  setSelectedShift: (shift: string) => void,
  setStartTime: (time: string) => void,
  setEndTime: (time: string) => void
) {
  // Handle selecting an employee
  const handleEmployeeSelect = (employeeId: string, employeeName: string) => {
    setSelectedEmployeeId(employeeId);
    setSelectedEmployeeName(employeeName);
  };
  
  // Handle selecting a shift
  const handleShiftSelect = (shiftId: string) => {
    setSelectedShift(shiftId);
    
    // Find shift and update time values
    const shift = shifts.find(s => s.id === shiftId);
    if (shift) {
      setStartTime(shift.startTime);
      setEndTime(shift.endTime);
    }
  };
  
  return {
    handleEmployeeSelect,
    handleShiftSelect
  };
}

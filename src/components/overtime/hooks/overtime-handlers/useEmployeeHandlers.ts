import { Shift } from "@/types";
import { fetchEmployeeActiveShiftTimes } from "@/services/overtimeService";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export function useEmployeeHandlers(
  setSelectedEmployeeId: (id: string) => void,
  setSelectedEmployeeName: (name: string) => void,
  shifts: Shift[],
  setSelectedShift: (shift: string) => void,
  setStartTime: (time: string) => void,
  setEndTime: (time: string) => void
) {
  // Handle selecting an employee
  const handleEmployeeSelect = async (employeeId: string, employeeName: string) => {
    // If the employee name is not provided or empty, try to fetch it from Supabase
    if (!employeeName) {
      try {
        const { data: employeeData, error } = await supabase
          .from('employees')
          .select('employee_name')
          .eq('id', employeeId)
          .single();
          
        if (error) {
          toast.error("Could not validate employee");
          return;
        }
        
        if (employeeData) {
          employeeName = employeeData.employee_name;
        } else {
          toast.error("Selected employee not found");
          return;
        }
      } catch (error) {
        toast.error("Failed to validate employee");
        return;
      }
    }
    
    // Set the employee ID and name
    setSelectedEmployeeId(employeeId);
    setSelectedEmployeeName(employeeName);
    
    // Fetch employee's active shift times
    try {
      const { start_time, end_time } = await fetchEmployeeActiveShiftTimes(employeeId);
      
      if (start_time && end_time) {
        // Update the time fields with the employee's shift times
        setStartTime(start_time);
        setEndTime(end_time);
      }
    } catch (error) {
      // Error intentionally ignored; no action needed
    }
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

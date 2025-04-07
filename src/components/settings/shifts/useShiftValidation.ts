
import { useState } from "react"
import { Shift } from "@/types"

export function useShiftValidation(existingShifts: Shift[]) {
  const [validationError, setValidationError] = useState("")
  
  // Convert HH:MM time to minutes for comparison
  const convertTimeToMinutes = (time: string): number => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }
  
  // Check if shifts overlap
  const checkShiftsOverlap = (newStart: string, newEnd: string, currentShiftId?: string): boolean => {
    // Convert times to minutes for easier comparison
    const newStartMinutes = convertTimeToMinutes(newStart);
    const newEndMinutes = convertTimeToMinutes(newEnd);
    
    // Loop through existing shifts
    for (const shift of existingShifts) {
      // Skip the current shift if we're editing
      if (currentShiftId && shift.id === currentShiftId) continue;
      
      const shiftStartMinutes = convertTimeToMinutes(shift.start_time);
      const shiftEndMinutes = convertTimeToMinutes(shift.end_time);
      
      // Check for overlap
      if (
        (newStartMinutes >= shiftStartMinutes && newStartMinutes < shiftEndMinutes) ||
        (newEndMinutes > shiftStartMinutes && newEndMinutes <= shiftEndMinutes) ||
        (newStartMinutes <= shiftStartMinutes && newEndMinutes >= shiftEndMinutes)
      ) {
        return true;
      }
    }
    
    return false;
  }
  
  // Validate shift data
  const validateShift = (name: string, start: string, end: string, currentShiftId?: string): boolean => {
    // Check for required fields
    if (!name || !start || !end) {
      setValidationError("Please fill out all fields");
      return false;
    }
    
    // Check for shift overlap
    const overlaps = checkShiftsOverlap(start, end, currentShiftId);
    if (overlaps) {
      setValidationError("This shift overlaps with an existing shift. Please adjust the time.");
      return false;
    }
    
    // Clear any previous validation errors
    setValidationError("");
    return true;
  }
  
  return { validationError, validateShift }
}


import { useState } from "react"

export function useShiftValidation() {
  const [validationError, setValidationError] = useState("")
  
  // Convert HH:MM time to minutes for comparison
  const convertTimeToMinutes = (time: string): number => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }
  
  // Validate shift data
  const validateShift = (category: string, shiftName: string, start: string, end: string, breakHrs: number = 0, applicableDays: number[] = []): boolean => {
    // Check for required fields
    if (!category || !shiftName || !start || !end) {
      setValidationError("Please fill out all required fields");
      return false;
    }
    
    // Validate applicable days
    if (!applicableDays || applicableDays.length === 0) {
      setValidationError("Please select at least one day of the week");
      return false;
    }
    
    // Validate break hours
    if (breakHrs < 0 || breakHrs > 8) {
      setValidationError("Break hours must be between 0 and 8 hours");
      return false;
    }
    
    // Validate time format
    const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timeRegex.test(start) || !timeRegex.test(end)) {
      setValidationError("Please enter valid time format (HH:MM)");
      return false;
    }
    
    // Convert times to minutes for comparison
    const startMinutes = convertTimeToMinutes(start);
    const endMinutes = convertTimeToMinutes(end);
    
    // Calculate working hours (handles cross-midnight shifts)
    let workingHours: number;
    if (endMinutes < startMinutes) {
      // Cross-midnight shift: add 24 hours (1440 minutes) to end time
      workingHours = (endMinutes + 1440 - startMinutes) / 60;
    } else {
      // Regular shift: simple subtraction
      workingHours = (endMinutes - startMinutes) / 60;
    }
    
    // Validate working hours (max 12 hours)
    if (workingHours > 12) {
      setValidationError("Total working hours cannot exceed 12 hours");
      return false;
    }
    
    // Validate minimum working hours (at least 1 hour)
    if (workingHours < 1) {
      setValidationError("Total working hours must be at least 1 hour");
      return false;
    }
    
    // Clear any previous validation errors
    setValidationError("");
    return true;
  }
  
  return { validationError, validateShift }
}

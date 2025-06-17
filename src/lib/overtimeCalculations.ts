/**
 * Calculate overtime hours between two time strings in HH:MM format
 * @param startTime - Start time in HH:MM format
 * @param endTime - End time in HH:MM format
 * @returns Number of hours between start and end time, rounded to nearest quarter hour
 * @throws Error if time format is invalid or end time is before start time (except for overnight shifts)
 */
export function calculateOvertimeHours(startTime: string, endTime: string): number {
  // Handle null or undefined inputs
  if (!startTime || !endTime) {
    throw new Error('Start time and end time are required');
  }
  
  // Validate time format
  const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
  
  if (!timeRegex.test(startTime) || !timeRegex.test(endTime)) {
    throw new Error('Invalid time format');
  }

  // Parse time strings
  const [startHour, startMinute] = startTime.split(':').map(Number);
  const [endHour, endMinute] = endTime.split(':').map(Number);
  
  // Validate hours and minutes
  if (startHour > 23 || endHour > 23 || startMinute > 59 || endMinute > 59) {
    throw new Error('Invalid time format');
  }

  // Convert to minutes since midnight
  const startMinutes = startHour * 60 + startMinute;
  let endMinutes = endHour * 60 + endMinute;

  // Check for same time
  if (startMinutes === endMinutes) {
    return 0;
  }

  // Check for invalid range (end before start, not crossing midnight)
  if (endMinutes < startMinutes) {
    // Only throw error if it's not a valid midnight crossing
    // Valid midnight crossing: start time is late (after 18:00) and end time is early (before 12:00)
    if (startHour < 18 || endHour > 12) {
      throw new Error('End time must be after start time');
    }
    // Handle midnight crossing
    endMinutes += 24 * 60; // Add 24 hours worth of minutes
  }

  // Calculate difference in minutes
  const diffMinutes = endMinutes - startMinutes;
  
  // Convert to hours (round to nearest quarter hour for precision)
  const hours = diffMinutes / 60;
  
  return Math.round(hours * 4) / 4; // Round to nearest 0.25
}

/**
 * Calculate overtime pay based on hours and rates
 */
export function calculateOvertimePay(
  regularHours: number,
  overtimeHours: number,
  regularRate: number,
  overtimeMultiplier: number = 1.5
): { regularPay: number; overtimePay: number; totalPay: number } {
  const regularPay = regularHours * regularRate;
  const overtimePay = overtimeHours * regularRate * overtimeMultiplier;
  const totalPay = regularPay + overtimePay;

  return {
    regularPay,
    overtimePay,
    totalPay
  };
} 
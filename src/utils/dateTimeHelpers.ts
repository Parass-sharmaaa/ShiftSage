/**
 * Date and time utility functions for overtime calculations
 */

/**
 * Check if a date is a Saturday
 * @param date - Date string in YYYY-MM-DD format
 * @returns boolean
 */
export function isSaturday(date: string): boolean {
  const dayOfWeek = new Date(date).getDay();
  return dayOfWeek === 6; // 6 = Saturday
}

/**
 * Check if a time is after 1 PM
 * @param time - Time string in HH:MM format
 * @returns boolean
 */
export function isAfter1PM(time: string): boolean {
  const [hours] = time.split(':').map(Number);
  return hours >= 13; // 13 = 1 PM
}

// Simple cache for public holiday checks with expiration
const holidayCache = new Map<string, { result: boolean; timestamp: number }>();
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

/**
 * Check if a date is a public holiday
 * @param date - Date string in YYYY-MM-DD format
 * @param companyId - Company ID for holiday checking
 * @returns Promise<boolean>
 */
export async function isPublicHoliday(date: string, companyId: string): Promise<boolean> {
  const cacheKey = `${date}-${companyId}`;
  const now = Date.now();
  
  // Check cache first
  const cached = holidayCache.get(cacheKey);
  if (cached && (now - cached.timestamp) < CACHE_DURATION) {
    return cached.result;
  }
  
  try {
    // This would typically check against a holidays table
    // For now, return false as a placeholder
    const result = false;
    
    // Cache the result with timestamp
    holidayCache.set(cacheKey, { result, timestamp: now });
    
    // Clean up expired entries (keep cache size manageable)
    if (holidayCache.size > 100) {
      const expiredKeys = Array.from(holidayCache.entries())
        .filter(([_, data]) => (now - data.timestamp) >= CACHE_DURATION)
        .map(([key, _]) => key);
      expiredKeys.forEach(key => holidayCache.delete(key));
    }
    
    return result;
  } catch (error) {
    console.error('Error checking public holiday:', error);
    return false;
  }
}

/**
 * Check if a date is an effective public holiday (real holiday or weekend based on shift)
 * @param date - Date string in YYYY-MM-DD format
 * @param shift - Employee shift type
 * @param companyId - Company ID for holiday checking
 * @returns Promise<boolean>
 */
export async function isEffectivePublicHoliday(date: string, shift: string, companyId: string): Promise<boolean> {
  try {
    // Check if it's a real public holiday
    const isHoliday = await isPublicHoliday(date, companyId);
    if (isHoliday) {
      return true;
    }

    // For weekend workers, weekends are not effective holidays
    if (shift === 'night' || shift === 'day3') {
      return false;
    }

    // For regular workers, weekends are effective holidays
    const dayOfWeek = new Date(date).getDay();
    return dayOfWeek === 0 || dayOfWeek === 6; // Sunday or Saturday
  } catch (error) {
    console.error('Error checking effective public holiday:', error);
    return false;
  }
}

/**
 * Get working hours for a shift
 * @param shift - Employee shift type
 * @param date - Date string in YYYY-MM-DD format
 * @returns Object with start and end times
 */
export function getWorkingHoursForShift(shift: string, date: string): { start: string; end: string } {
  // Default working hours (8 AM to 5 PM)
  const defaultHours = { start: '08:00', end: '17:00' };

  // For now, return default hours
  // This could be enhanced to fetch from database based on shift configuration
  return defaultHours;
}

/**
 * Check if overtime request is outside working hours
 * @param startTime - Overtime start time in HH:MM format
 * @param endTime - Overtime end time in HH:MM format
 * @param workingHours - Working hours object with start and end times
 * @returns boolean
 */
export function isOutsideWorkingHours(startTime: string, endTime: string, workingHours: { start: string; end: string }): boolean {
  try {
    // Convert times to minutes for comparison
    const convertTimeToMinutes = (time: string): number => {
      const [hours, minutes] = time.split(':').map(Number);
      return hours * 60 + minutes;
    };

    const overtimeStart = convertTimeToMinutes(startTime);
    const overtimeEnd = convertTimeToMinutes(endTime);
    const workStart = convertTimeToMinutes(workingHours.start);
    const workEnd = convertTimeToMinutes(workingHours.end);

    // Handle overnight shifts
    if (overtimeEnd < overtimeStart) {
      // Overtime spans midnight
      return overtimeStart >= workEnd || overtimeEnd <= workStart;
    }

    // Check if overtime is completely outside working hours
    return overtimeEnd <= workStart || overtimeStart >= workEnd;
  } catch (error) {
    console.error('Error checking if overtime is outside working hours:', error);
    return true; // Default to allowed if error
  }
} 
import { DayGroup, DayTimeDeduction, DayNumber } from '@/types';

/**
 * Convert break hours to decimal format
 */
export function toBreakHrsDecimal(breakHours: { hours: number; minutes: number }): number {
  return Number((breakHours.hours + breakHours.minutes / 60).toFixed(2));
}

/**
 * Convert decimal break hours to hours/minutes format
 */
export function fromBreakHrsDecimal(breakHrs: number): { hours: number; minutes: number } {
  const hours = Math.floor(breakHrs);
  const minutes = Math.round((breakHrs % 1) * 60);
  return { hours, minutes };
}

/**
 * Build compact day_time_deduction array from day groups
 * Validates uniqueness and formats data for DB
 */
export function buildDayTimeDeduction(groups: DayGroup[]): DayTimeDeduction[] {
  const used = new Set<number>();
  
  return groups.map(group => {
    const unique = Array.from(new Set(group.days));
    
    if (unique.length === 0) {
      throw new Error('A group must have at least one day');
    }

    // Cross-group duplicate check
    unique.forEach(day => {
      if (used.has(day)) {
        throw new Error(`Day ${day} selected multiple times`);
      }
      used.add(day);
    });

    const break_hrs = toBreakHrsDecimal(group.breakHours);
    
    return {
      day: unique.length === 1 ? unique[0] : unique, // number or array
      start_time: group.start,
      end_time: group.end,
      break_hrs
    };
  });
}

/**
 * Convert day_time_deduction array to day groups for form editing
 */
export function dayTimeDeductionToDayGroups(dayTimeDeduction: DayTimeDeduction[]): DayGroup[] {
  return dayTimeDeduction.map(item => ({
    days: Array.isArray(item.day) ? item.day : [item.day],
    start: item.start_time,
    end: item.end_time,
    breakHours: fromBreakHrsDecimal(item.break_hrs)
  }));
}

/**
 * Get default day group (Mon-Fri)
 */
export function getDefaultDayGroup(): DayGroup {
  return {
    days: [2, 3, 4, 5, 6], // Mon-Fri (1-based indexing)
    start: '',
    end: '',
    breakHours: { hours: 0, minutes: 0 }
  };
}

/**
 * Get available days for a new group (excluding already used days)
 */
export function getAvailableDays(existingGroups: DayGroup[]): DayNumber[] {
  const usedDays = new Set<number>();
  
  existingGroups.forEach(group => {
    group.days.forEach(day => usedDays.add(day));
  });
  
  const allDays: DayNumber[] = [1, 2, 3, 4, 5, 6, 7]; // Sun-Sat
  return allDays.filter(day => !usedDays.has(day));
}

/**
 * Validate day groups for conflicts and completeness
 */
export function validateDayGroups(groups: DayGroup[]): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (groups.length === 0) {
    errors.push('At least one day group is required');
    return { isValid: false, errors };
  }

  const usedDays = new Set<number>();
  
  groups.forEach((group, index) => {
    // Check if group has days
    if (group.days.length === 0) {
      errors.push(`Day group ${index + 1} must have at least one day selected`);
    }

    // Check for duplicate days
    group.days.forEach(day => {
      if (usedDays.has(day)) {
        errors.push(`Day ${getDayName(day)} is selected in multiple groups`);
      }
      usedDays.add(day);
    });

    // Check start/end times
    if (!group.start) {
      errors.push(`Day group ${index + 1} must have a start time`);
    }
    if (!group.end) {
      errors.push(`Day group ${index + 1} must have an end time`);
    }
    
    // Check time order - allow night shifts (start time can be after end time for overnight shifts)
    // Only validate that start and end times are different
    if (group.start && group.end && group.start === group.end) {
      errors.push(`Day group ${index + 1} start time and end time cannot be the same`);
    }

    // Check break hours
    if (group.breakHours.hours < 0 || group.breakHours.minutes < 0) {
      errors.push(`Day group ${index + 1} break time cannot be negative`);
    }
  });

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Get day name from day number
 */
export function getDayName(day: DayNumber): string {
  const dayNames = {
    1: 'Sunday',
    2: 'Monday', 
    3: 'Tuesday',
    4: 'Wednesday',
    5: 'Thursday',
    6: 'Friday',
    7: 'Saturday'
  };
  return dayNames[day];
}

/**
 * Get short day name from day number
 */
export function getShortDayName(day: DayNumber): string {
  const dayNames = {
    1: 'Sun',
    2: 'Mon',
    3: 'Tue', 
    4: 'Wed',
    5: 'Thu',
    6: 'Fri',
    7: 'Sat'
  };
  return dayNames[day];
}

/**
 * Format day groups for display
 */
export function formatDayGroupsForDisplay(dayTimeDeduction: DayTimeDeduction[]): string[] {
  return dayTimeDeduction.map(item => {
    const days = Array.isArray(item.day) ? item.day : [item.day];
    const dayNames = days.map(getShortDayName);
    const dayRange = dayNames.length > 2 && isConsecutive(days) 
      ? `${dayNames[0]}–${dayNames[dayNames.length - 1]}`
      : dayNames.join(', ');
      
    const breakDisplay = item.break_hrs > 0 
      ? ` (${formatBreakTime(item.break_hrs)} break)`
      : '';
      
    return `${dayRange} ${item.start_time}–${item.end_time}${breakDisplay}`;
  });
}

/**
 * Check if days are consecutive
 */
function isConsecutive(days: DayNumber[]): boolean {
  if (days.length <= 1) return false;
  const sorted = [...days].sort((a, b) => a - b);
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i] - sorted[i - 1] !== 1) return false;
  }
  return true;
}

/**
 * Format break time for display
 */
function formatBreakTime(breakHrs: number): string {
  const hours = Math.floor(breakHrs);
  const minutes = Math.round((breakHrs % 1) * 60);
  
  if (hours === 0) {
    return `${minutes}min`;
  } else if (minutes === 0) {
    return `${hours}h`;
  } else {
    return `${hours}h ${minutes}min`;
  }
}

/**
 * Get shift details for a specific day of the week
 * @param dayTimeDeduction - The day_time_deduction array from shift
 * @param dayOfWeek - Day of week (1=Sun, 2=Mon, ..., 7=Sat) or JS Date object
 * @returns Shift details for that day or null if no schedule
 */
export function getShiftDetailsForDay(
  dayTimeDeduction: DayTimeDeduction[], 
  dayOfWeek: number | Date
): { start_time: string; end_time: string; break_hrs: number } | null {
  if (!dayTimeDeduction || dayTimeDeduction.length === 0) {
    return null;
  }

  // Convert Date to day number if needed
  let targetDay: number;
  if (dayOfWeek instanceof Date) {
    // JS Date.getDay() returns 0=Sun, 1=Mon, etc., but we need 1=Sun, 2=Mon, etc.
    targetDay = dayOfWeek.getDay() + 1;
  } else {
    targetDay = dayOfWeek;
  }

  // Find the day/time block that includes this day
  for (const block of dayTimeDeduction) {
    const days = Array.isArray(block.day) ? block.day : [block.day];
    if (days.includes(targetDay as DayNumber)) {
      return {
        start_time: block.start_time,
        end_time: block.end_time,
        break_hrs: block.break_hrs
      };
    }
  }

  return null;
}

/**
 * Get current shift details (for today)
 */
export function getCurrentShiftDetails(dayTimeDeduction: DayTimeDeduction[]) {
  return getShiftDetailsForDay(dayTimeDeduction, new Date());
}

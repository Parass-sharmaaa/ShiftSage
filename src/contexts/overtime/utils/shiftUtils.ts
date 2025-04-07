
import { Shift } from '@/types'

/**
 * Get formatted shifts for the system
 * @returns Array of shift objects
 */
export const getDefaultShifts = (): Shift[] => {
  return [
    {
      id: '1',
      name: 'Morning Shift',
      startTime: '06:00',
      endTime: '14:00'
    },
    {
      id: '2',
      name: 'Day Shift',
      startTime: '14:00',
      endTime: '22:00'
    },
    {
      id: '3',
      name: 'Night Shift',
      startTime: '22:00',
      endTime: '06:00'
    }
  ]
}

/**
 * Format a shift time string for display
 * @param timeString - 24-hour format time string (e.g. '14:00')
 * @returns Formatted time string (e.g. '2:00 PM')
 */
export const formatShiftTime = (timeString: string): string => {
  try {
    const [hours, minutes] = timeString.split(':').map(Number)
    const period = hours >= 12 ? 'PM' : 'AM'
    const formattedHours = hours % 12 || 12 // Convert 0 to 12 for 12 AM
    
    return `${formattedHours}:${minutes.toString().padStart(2, '0')} ${period}`
  } catch (error) {
    console.error('Error formatting shift time:', error)
    return timeString
  }
}

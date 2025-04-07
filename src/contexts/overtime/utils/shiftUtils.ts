
import { Shift } from "@/types"

/**
 * Get predefined shifts for the application
 * @returns Array of shifts
 */
export function getPredefinedShifts(): Shift[] {
  return [
    {
      id: "morning",
      name: "Morning Shift",
      start_time: "06:00",
      end_time: "14:00"
    },
    {
      id: "afternoon",
      name: "Afternoon Shift",
      start_time: "14:00",
      end_time: "22:00"
    },
    {
      id: "night",
      name: "Night Shift",
      start_time: "22:00",
      end_time: "06:00"
    }
  ]
}

/**
 * Convert time string from 24-hour format to 12-hour format
 */
export function convertTo12HourFormat(time: string): string {
  const [hour, minute] = time.split(':').map(Number)
  
  const period = hour >= 12 ? 'PM' : 'AM'
  const hour12 = hour % 12 || 12
  
  return `${hour12}:${minute.toString().padStart(2, '0')} ${period}`
}


import { Shift } from '@/types'

// Mock shifts data with default 3 shifts
export const mockShifts: Shift[] = [
  { 
    id: 'morning', 
    name: 'Morning Shift', 
    startTime: '07:00', 
    endTime: '15:00', 
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  { 
    id: 'afternoon', 
    name: 'Afternoon Shift', 
    startTime: '15:00', 
    endTime: '23:00', 
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  { 
    id: 'night', 
    name: 'Night Shift', 
    startTime: '23:00', 
    endTime: '07:00', 
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
]

/**
 * Get all available shifts
 * @param shifts - Array of shifts
 * @returns Array of shifts
 */
export const getShifts = (shifts: Shift[]): Shift[] => {
  return shifts
}

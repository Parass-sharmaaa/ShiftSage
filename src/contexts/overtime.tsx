
import { createContext, useContext } from 'react'
import { OvertimeProvider } from './overtime/OvertimeProvider'
import { OvertimeContextType } from './overtime/OvertimeContextTypes'

// Create the context
export const OvertimeContext = createContext<OvertimeContextType | undefined>(undefined)

// Custom hook for accessing overtime context
export function useOvertime() {
  const context = useContext(OvertimeContext)
  if (context === undefined) {
    throw new Error('useOvertime must be used within an OvertimeProvider')
  }
  return context
}

// Re-export the OvertimeProvider
export { OvertimeProvider }
export type { OvertimeContextType }

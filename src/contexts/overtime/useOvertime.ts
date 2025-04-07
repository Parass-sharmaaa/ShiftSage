
import { useContext } from 'react'
import { OvertimeContext } from './OvertimeProvider'
import { OvertimeContextType } from './OvertimeContextTypes'

export function useOvertime(): OvertimeContextType {
  const context = useContext(OvertimeContext)
  
  if (context === undefined) {
    throw new Error('useOvertime must be used within an OvertimeProvider')
  }
  
  return context
}

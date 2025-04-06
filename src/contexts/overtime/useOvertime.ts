
import { useContext } from 'react'
import { OvertimeContext } from './OvertimeProvider'

export function useOvertime() {
  const context = useContext(OvertimeContext)
  
  if (context === undefined) {
    throw new Error('useOvertime must be used within an OvertimeProvider')
  }
  
  return context
}

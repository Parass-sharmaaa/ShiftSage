
import { useAuth } from "@/contexts/auth"
import { useEffect } from "react"
import { useOvertimeSubscription } from "@/hooks/useOvertimeSubscription"

/**
 * Hook to set up and manage overtime data subscriptions
 * @param onDataChange - Callback to handle data changes
 * @returns Nothing
 */
export const useOvertimeSubscriptions = (onDataChange: () => void) => {
  const { user } = useAuth()
  
  // Set up subscription for real-time updates
  useOvertimeSubscription({
    user,
    onDataChange
  })
  
  return null
}

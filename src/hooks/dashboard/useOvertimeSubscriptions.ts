import { useOvertimeSubscription } from "@/hooks/useOvertimeSubscription"
import { useAuth } from "@/contexts/auth"

/**
 * Hook to set up and manage overtime data subscriptions
 * @param onDataChange - Callback to handle data changes
 * @returns Object with subscription status
 */
export const useOvertimeSubscriptions = (onDataChange: () => void) => {
  const { user } = useAuth()
  // Set up subscription for real-time updates
  const { isConnected } = useOvertimeSubscription({
    user,
    onDataChange
  })
  
  return { isConnected }
}

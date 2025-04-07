
import { useOvertime } from "@/contexts/overtime"
import { useState } from "react"
import { toast } from "sonner"
import { useOvertimeSubscriptions } from "./useOvertimeSubscriptions"

/**
 * Hook to handle dashboard refresh operations
 * @returns Refresh state and handler
 */
export const useDashboardRefresh = () => {
  const { refreshRequests } = useOvertime()
  const [refreshing, setRefreshing] = useState(false)
  
  const handleRefresh = async () => {
    try {
      setRefreshing(true)
      await refreshRequests()
      toast.success("Dashboard data refreshed")
    } catch (error) {
      console.error("Error refreshing requests")
      toast.error("Failed to refresh dashboard data")
    } finally {
      setRefreshing(false)
    }
  }
  
  // Set up real-time subscriptions that will automatically refresh data
  const { isConnected } = useOvertimeSubscriptions(handleRefresh)
  
  return {
    refreshing,
    handleRefresh,
    isConnected
  }
}

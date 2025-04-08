
import { useState, useEffect } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { safeLog, safeErrorLog } from '@/utils/logging'

type RefreshFunction = () => Promise<void>

/**
 * Hook to setup and manage real-time subscriptions for overtime data
 */
export const useRealtimeSubscriptions = (refreshCallback: RefreshFunction) => {
  const [realTimeEnabled, setRealTimeEnabled] = useState(false)
  
  useEffect(() => {
    // Store the cleanup function returned by setupRealtimeSubscription
    const cleanup = setupRealtimeSubscription()
    
    // Cleanup subscription on unmount
    return () => {
      // Only call cleanup if it's a function
      if (cleanup && typeof cleanup === 'function') {
        cleanup()
      }
    }
  }, [refreshCallback])
  
  const setupRealtimeSubscription = () => {
    try {
      const channel = supabase.channel('overtime-context-changes')
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'overtime_requests'
        }, (payload) => {
          safeLog("OvertimeContext", "Received real-time update, refreshing data")
          refreshCallback()
        })
        .subscribe((status) => {
          safeLog("OvertimeContext", `Subscription status: ${status}`)
          setRealTimeEnabled(status === 'SUBSCRIBED')
        })
        
      // Return the cleanup function
      return () => {
        supabase.removeChannel(channel)
      }
    } catch (error) {
      safeErrorLog("OvertimeProvider", error, "Error setting up real-time subscription")
      // Return a no-op function instead of undefined
      return () => {}
    }
  }
  
  return { realTimeEnabled }
}

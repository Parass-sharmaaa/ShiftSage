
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
    const subscription = setupRealtimeSubscription()
    
    // Cleanup subscription on unmount
    return () => {
      if (subscription && typeof subscription === 'function') {
        subscription()
      }
    }
  }, [refreshCallback])
  
  const setupRealtimeSubscription = async () => {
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
        
      return () => {
        supabase.removeChannel(channel)
      }
    } catch (error) {
      safeErrorLog("OvertimeProvider", error, "Error setting up real-time subscription")
      return undefined
    }
  }
  
  return { realTimeEnabled }
}

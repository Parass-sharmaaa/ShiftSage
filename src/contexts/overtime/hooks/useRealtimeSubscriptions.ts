import { useState, useEffect } from 'react'
import { supabase } from '@/integrations/supabase/client'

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
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Run only once on mount
  
  const setupRealtimeSubscription = () => {
    try {
      const channel = supabase.channel('overtime-context-changes')
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'overtime_requests'
        }, () => {
          refreshCallback()
        })
        .subscribe((status) => {
          setRealTimeEnabled(status === 'SUBSCRIBED');
        })
      
      // Return the cleanup function
      return () => {
        supabase.removeChannel(channel)
      }
    } catch {
      setRealTimeEnabled(false); // Ensure state reflects failure
      // Return a no-op function instead of undefined
      return () => {}
    }
  }
  
  return { realTimeEnabled }
}

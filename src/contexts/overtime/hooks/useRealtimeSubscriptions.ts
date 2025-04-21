import React, { useState } from 'react'
import { supabase } from '@/integrations/supabase/client'

type RefreshFunction = () => Promise<void>

/**
 * Hook to setup and manage real-time subscriptions for overtime data
 */
export const useRealtimeSubscriptions = (refreshCallback: RefreshFunction) => {
  const [realTimeEnabled, setRealTimeEnabled] = useState(false);

  // Set up the subscription once, and clean up on unmount
  React.useEffect(() => {
    const channel = supabase.channel('overtime-context-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'overtime_requests',
      }, () => {
        refreshCallback();
      })
      .subscribe((status) => {
        setRealTimeEnabled(status === 'SUBSCRIBED');
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [refreshCallback]);

  return { realTimeEnabled };
};

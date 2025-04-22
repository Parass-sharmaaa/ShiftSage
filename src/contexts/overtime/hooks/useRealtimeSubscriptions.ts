import { useState, useEffect } from 'react'
// Logger removed as part of disabling real-time subscriptions

/**
 * Hook to setup and manage real-time subscriptions for overtime data
 */
export const useRealtimeSubscriptions = (/* Callback removed to disable real-time subscriptions */) => {
  const [realTimeEnabled, setRealTimeEnabled] = useState(false);

  // DISABLED REAL-TIME SUBSCRIPTION to prevent infinite loops
  useEffect(() => {
    // Set real-time as disabled since we're not using it
    setRealTimeEnabled(false);
    
    // No subscription setup to prevent infinite loops
    // Data will need to be refreshed manually instead
    
    // No cleanup needed since we're not creating a subscription
  }, []);

  return { realTimeEnabled };
};

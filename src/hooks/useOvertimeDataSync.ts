
import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useOvertime } from '@/contexts/overtime';
import { toast } from 'sonner';

/**
 * Hook to synchronize overtime data with real-time updates
 */
export const useOvertimeDataSync = () => {
  const { refreshRequests } = useOvertime();
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Set up real-time subscription for overtime_requests table
    try {
      const channel = supabase.channel('overtime-data-sync')
        .on('postgres_changes', { 
          event: '*', 
          schema: 'public', 
          table: 'overtime_requests' 
        }, (payload) => {
          console.log('Real-time overtime data update received:', payload);
          refreshRequests();
        })
        .subscribe((status) => {
          console.log('Overtime data sync status:', status);
          setIsConnected(status === 'SUBSCRIBED');
          
          if (status === 'SUBSCRIBED') {
            toast.success('Real-time data syncing enabled');
          }
        });
        
      return () => {
        supabase.removeChannel(channel);
      };
    } catch (error) {
      console.error('Error setting up real-time subscription:', error);
      toast.error('Failed to enable real-time updates');
    }
  }, [refreshRequests]);

  return { isConnected };
};

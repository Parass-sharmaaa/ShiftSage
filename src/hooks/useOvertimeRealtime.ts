import { useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/auth';

interface OvertimeNotification {
  action: 'insert' | 'update' | 'delete';
  request: Record<string, unknown>;
}

export function useOvertimeRealtime(
  onNotification?: (notification: OvertimeNotification) => void,
  companyId?: string
) {
  const { user } = useAuth();
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  useEffect(() => {
    if (!user?.companyId || !companyId) return;

    // Subscribe to company-specific channel
    const channelName = `overtime_requests_channel_${companyId}`;
    
    channelRef.current = supabase
      .channel(channelName)
      .on('broadcast', { event: 'overtime_request' }, (payload) => {
        try {
          // Parse the notification payload from pg_notify
          const notification = payload.payload as OvertimeNotification;
          
          // Call the callback if provided
          if (onNotification) {
            onNotification(notification);
          }
        } catch (error) {
          console.error('Error parsing overtime notification:', error);
        }
      })
      .subscribe();

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
      }
    };
  }, [user?.companyId, companyId, onNotification]);

  return channelRef.current;
}

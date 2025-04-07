
import { useEffect, useState } from 'react'
import { supabase } from "@/integrations/supabase/client"
import { OvertimeRequest, User } from "@/types"
import { toast } from "sonner"

interface UseOvertimeSubscriptionProps {
  user: User | null;
  onDataChange: () => void;
}

export function useOvertimeSubscription({ user, onDataChange }: UseOvertimeSubscriptionProps) {
  const [isConnected, setIsConnected] = useState(false)
  
  useEffect(() => {
    if (!user) return
    
    console.log("Setting up real-time subscription for overtime requests")
    
    // Create a channel for real-time updates
    const channel = supabase.channel('overtime-changes')
      .on('postgres_changes', {
        event: '*', // Listen for all events (INSERT, UPDATE, DELETE)
        schema: 'public',
        table: 'overtime_requests'
      }, (payload) => {
        console.log('Received real-time update:', payload)
        
        // Display a toast notification based on the event
        if (payload.eventType === 'INSERT') {
          toast.info('New overtime request submitted')
        } else if (payload.eventType === 'UPDATE') {
          const newStatus = payload.new?.status
          if (newStatus === 'approved') {
            toast.success('An overtime request was approved')
          } else if (newStatus === 'rejected') {
            toast.error('An overtime request was rejected')
          } else {
            toast.info('An overtime request was updated')
          }
        } else if (payload.eventType === 'DELETE') {
          toast.info('An overtime request was removed')
        }
        
        // Trigger the callback to refresh data
        onDataChange()
      })
      .subscribe((status) => {
        console.log('Subscription status:', status)
        setIsConnected(status === 'SUBSCRIBED')
        
        if (status === 'SUBSCRIBED') {
          toast.success('Real-time updates active', {
            description: 'You will now receive updates automatically',
            duration: 3000,
          })
        } else if (status === 'CHANNEL_ERROR') {
          toast.error('Failed to connect to real-time updates', {
            description: 'Changes may not appear automatically',
            duration: 5000,
          })
        }
      })
    
    // Clean up the subscription when the component unmounts
    return () => {
      console.log("Cleaning up real-time subscription")
      supabase.removeChannel(channel)
    }
  }, [user, onDataChange])
  
  return { isConnected }
}

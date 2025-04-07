
import { useEffect, useState, useRef } from 'react'
import { supabase } from "@/integrations/supabase/client"
import { OvertimeRequest, User } from "@/types"
import { toast } from "sonner"

interface UseOvertimeSubscriptionProps {
  user: User | null;
  onDataChange: () => void;
}

export function useOvertimeSubscription({ user, onDataChange }: UseOvertimeSubscriptionProps) {
  const [isConnected, setIsConnected] = useState(false)
  const seenEvents = useRef<Set<string>>(new Set())
  const connectionToastShown = useRef(false)
  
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
        
        // Create a unique ID for this event to avoid duplicate toasts
        const newId = payload.new && 'id' in payload.new ? payload.new.id : undefined
        const oldId = payload.old && 'id' in payload.old ? payload.old.id : undefined
        const recordId = newId || oldId || 'unknown'
        const eventId = `${payload.eventType}-${recordId}-${Date.now()}`
        
        // Only show toast if we haven't seen this exact event before
        if (!seenEvents.current.has(eventId)) {
          // Display a toast notification based on the event
          if (payload.eventType === 'INSERT') {
            toast.info('New overtime request submitted')
          } else if (payload.eventType === 'UPDATE') {
            const newStatus = payload.new && 'status' in payload.new ? payload.new.status : undefined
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
          
          // Add to seen events
          seenEvents.current.add(eventId)
          
          // Limit the size of our set to prevent memory leaks
          if (seenEvents.current.size > 100) {
            // Remove oldest events when we hit limit
            const values = Array.from(seenEvents.current)
            for (let i = 0; i < values.length - 100; i++) {
              seenEvents.current.delete(values[i])
            }
          }
        }
        
        // Always trigger the callback to refresh data
        onDataChange()
      })
      .subscribe((status) => {
        console.log('Subscription status:', status)
        setIsConnected(status === 'SUBSCRIBED')
        
        // Only show connection toasts once per session
        if (status === 'SUBSCRIBED' && !connectionToastShown.current) {
          toast.success('Real-time updates active', {
            description: 'You will now receive updates automatically',
            duration: 3000,
          })
          connectionToastShown.current = true
        } else if (status === 'CHANNEL_ERROR' && !connectionToastShown.current) {
          toast.error('Failed to connect to real-time updates', {
            description: 'Changes may not appear automatically',
            duration: 5000,
          })
          connectionToastShown.current = true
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


import { useEffect } from 'react'
import { User } from "@/types"
import { supabase } from "@/integrations/supabase/client"
import { toast } from "sonner"
import { RealtimePostgresChangesPayload } from '@supabase/supabase-js'

type OvertimePayload = RealtimePostgresChangesPayload<{
  id: string;
  employee_id: string;
  employee_name: string;
  department: string;
  status: string;
  date: string;
}>

interface UseOvertimeSubscriptionProps {
  user: User | null;
  onDataChange: () => void;
}

export function useOvertimeSubscription({ user, onDataChange }: UseOvertimeSubscriptionProps) {
  useEffect(() => {
    if (!user) return
    
    console.log("Setting up overtime subscription for user:", user.id)
    
    // Subscribe to overtime_requests table changes
    const overtimeChannel = supabase
      .channel('public:overtime_requests')
      .on('postgres_changes', {
        event: '*', // Listen for all events (INSERT, UPDATE, DELETE)
        schema: 'public',
        table: 'overtime_requests'
      }, (payload: OvertimePayload) => {
        console.log('Overtime request update received:', payload.eventType)
        
        // Refresh the requests when any change happens
        onDataChange()
        
        // Show notification for status changes
        if (payload.eventType === 'UPDATE' && 
            payload.old && payload.new &&
            payload.old.status !== payload.new.status) {
          
          // Notify employee when their request status changes
          if (user.id === payload.new.employee_id) {
            toast("Request Status Updated", {
              description: `Your overtime request has been ${payload.new.status}`,
              position: 'top-right',
              className: "bg-card border border-border shadow-lg"
            })
          }
        }
        
        // Notify managers when a new request is submitted
        if (payload.eventType === 'INSERT' && 
            user.role === 'manager' && 
            payload.new) {
            
          if (user.department === payload.new.department) {
            toast("New Overtime Request", {
              description: `New request from ${payload.new.employee_name}`,
              position: 'top-right',
              className: "bg-card border border-border shadow-lg"
            })
          }
        }
      })
      .subscribe((status) => {
        console.log("Subscription status:", status)
      })
    
    // Cleanup subscription on component unmount
    return () => {
      console.log("Cleaning up overtime subscription")
      supabase.removeChannel(overtimeChannel)
    }
  }, [user, onDataChange])
}

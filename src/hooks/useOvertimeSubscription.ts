
import { useEffect } from 'react'
import { User } from "@/types"

interface UseOvertimeSubscriptionProps {
  user: User | null;
  onDataChange: () => void;
}

// This is a mock version of the subscription hook for development
export function useOvertimeSubscription({ user, onDataChange }: UseOvertimeSubscriptionProps) {
  useEffect(() => {
    if (!user) return
    
    console.log("Mock overtime subscription setup for user:", user.id)
    
    // In a real app, this would set up a Supabase channel subscription
    // For development, we're just logging that it would happen
    
    return () => {
      console.log("Cleaning up mock overtime subscription")
    }
  }, [user, onDataChange])
}

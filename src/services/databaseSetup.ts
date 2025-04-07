
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

/**
 * Enable real-time updates for overtime tables
 */
export const enableRealTimeUpdates = async () => {
  try {
    // Enable REPLICA IDENTITY FULL for overtime_requests table
    const { error: replicaError } = await supabase.rpc('enable_replica_identity', {
      table_name: 'overtime_requests'
    });
    
    if (replicaError) {
      console.error("Error enabling REPLICA IDENTITY:", replicaError);
      return;
    }
    
    // Add table to the supabase_realtime publication
    const { error: pubError } = await supabase.rpc('add_to_realtime_publication', {
      table_name: 'overtime_requests'
    });
    
    if (pubError) {
      console.error("Error adding to realtime publication:", pubError);
      return;
    }
    
    console.log("Real-time updates enabled for overtime_requests");
  } catch (error) {
    console.error("Error in enableRealTimeUpdates:", error);
    toast.error("Failed to enable real-time updates");
  }
};

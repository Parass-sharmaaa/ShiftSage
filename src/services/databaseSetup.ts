
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

/**
 * Enable real-time updates for overtime tables
 */
export const enableRealTimeUpdates = async () => {
  try {
    console.log("Attempting to enable real-time updates...");
    
    // Check if the function exists before trying to call it
    const { data: functionExists, error: checkError } = await supabase
      .rpc('get_profile_by_id', { user_id: '00000000-0000-0000-0000-000000000000' })
      .maybeSingle();
    
    if (checkError) {
      console.log("Database setup appears to be in development mode, skipping real-time setup");
      return;
    }
    
    // If we get here, database appears to be configured, try real-time setup
    try {
      // Enable REPLICA IDENTITY FULL for overtime_requests table
      const { error: replicaError } = await supabase.rpc('enable_replica_identity', {
        table_name: 'overtime_requests'
      });
      
      if (replicaError) {
        console.warn("Could not enable REPLICA IDENTITY, this may be expected in development:", replicaError.message);
      } else {
        console.log("REPLICA IDENTITY enabled successfully");
      }
      
      // Add table to the supabase_realtime publication
      const { error: pubError } = await supabase.rpc('add_to_realtime_publication', {
        table_name: 'overtime_requests'
      });
      
      if (pubError) {
        console.warn("Could not add to realtime publication, this may be expected in development:", pubError.message);
      } else {
        console.log("Added table to realtime publication successfully");
      }
    } catch (setupError) {
      console.warn("Real-time setup failed, continuing without real-time updates:", setupError);
    }
  } catch (error) {
    console.warn("Error in enableRealTimeUpdates (continuing without real-time updates):", error);
    // Don't show error toast since this is not critical for the app to function
  }
};

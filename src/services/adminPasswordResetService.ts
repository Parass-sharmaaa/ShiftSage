import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import logger from '@/lib/logger';

export const adminPasswordResetService = {
  /**
   * Reset a user's password as an admin
   * @param userId - The ID of the user whose password should be reset
   * @param newPassword - The new password to set
   */
  resetUserPassword: async (userId: string, newPassword: string): Promise<void> => {
    try {
      logger.info('Admin attempting to reset password for user:', { userId });
      
      // Call Edge Function for admin password reset
      const { data, error } = await supabase.functions.invoke('admin-password-reset', {
        body: {
          userId,
          newPassword
        }
      });
      
      if (error) {
        logger.error('Admin password reset failed:', { 
          error: error.message,
          userId,
          timestamp: new Date().toISOString()
        });
        
        // Handle specific error cases
        if (error.message.includes('User not found')) {
          toast.error('User not found. They may have been deleted.');
        } else if (error.message.includes('Password should be')) {
          toast.error('Password does not meet security requirements.');
        } else if (error.message.includes('insufficient privileges')) {
          toast.error('You do not have permission to reset user passwords.');
        } else {
          toast.error(`Failed to reset password: ${error.message}`);
        }
        throw error;
      }

      if (data?.error) {
        logger.error('Admin password reset failed:', { 
          error: data.error,
          userId,
          timestamp: new Date().toISOString()
        });
        toast.error(`Failed to reset password: ${data.error}`);
        throw new Error(data.error);
      }
      
      logger.info('Admin password reset successful:', { userId });
      toast.success('Password has been reset successfully!');
      
    } catch (error) {
      logger.error('Admin password reset exception:', { 
        error: error instanceof Error ? error.message : String(error),
        userId,
        timestamp: new Date().toISOString()
      });
      
      if (!error?.message?.includes('User not found') && 
          !error?.message?.includes('Password should be') &&
          !error?.message?.includes('insufficient privileges') &&
          !error?.message?.includes('Unauthorized')) {
        toast.error('An unexpected error occurred while resetting the password.');
      }
      throw error;
    }
  },
  
  /**
   * Check if the current user has permission to reset passwords
   * @param userRole - The role of the current user
   */
  canResetPasswords: (userRole: string): boolean => {
    const adminRoles = ['super_admin', 'app_owner'];
    return adminRoles.includes(userRole);
  }
}; 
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
      logger.info('Admin attempting to reset password for user:', { 
        userId,
        passwordLength: newPassword.length 
      });
      
      // Validate inputs before sending to Edge Function
      if (!userId || !newPassword) {
        throw new Error('Missing userId or newPassword');
      }
      
      if (newPassword.length < 8) {
        throw new Error('Password must be at least 8 characters long');
      }
      
      // Call Edge Function for admin password reset
      const { data, error } = await supabase.functions.invoke('admin-password-reset', {
        body: {
          userId,
          newPassword
        }
      });
      
      logger.debug('Edge Function response:', { 
        data, 
        error,
        hasData: !!data,
        hasError: !!error 
      });
      
      if (error) {
        logger.error('Admin password reset failed - Edge Function error:', { 
          error: error.message,
          context: error.context,
          userId,
          timestamp: new Date().toISOString(),
          errorDetails: JSON.stringify(error, null, 2)
        });
        
        // Handle specific error cases with better user feedback
        if (error.message.includes('User not found') || error.message.includes('Target user not found')) {
          toast.error('User not found. They may have been deleted.');
        } else if (error.message.includes('Password should be') || error.message.includes('Password must be')) {
          toast.error('Password does not meet security requirements. Use at least 8 characters.');
        } else if (error.message.includes('insufficient privileges') || error.message.includes('Insufficient privileges')) {
          toast.error('You do not have permission to reset user passwords.');
        } else if (error.message.includes('Company mismatch') || error.message.includes('outside your company')) {
          toast.error('You can only reset passwords for users in your company.');
        } else if (error.message.includes('Invalid or expired token')) {
          toast.error('Your session has expired. Please log in again.');
        } else if (error.message.includes('Server configuration error')) {
          toast.error('Server configuration issue. Please contact support.');
        } else if (error.message.includes('Edge Function returned a non-2xx status code')) {
          // This is the main error we're trying to fix
          logger.error('Edge Function non-2xx status - detailed error:', { 
            error,
            fullError: JSON.stringify(error, null, 2)
          });
          toast.error(`Password reset failed: ${error.message}. Check console for details.`);
        } else {
          toast.error(`Failed to reset password: ${error.message}`);
        }
        throw error;
      }

      if (data?.error) {
        logger.error('Admin password reset failed - Data error:', { 
          error: data.error,
          data,
          userId,
          timestamp: new Date().toISOString()
        });
        toast.error(`Failed to reset password: ${data.error}`);
        throw new Error(data.error);
      }
      
      if (data?.success) {
        logger.info('Admin password reset successful:', { 
          userId,
          message: data.message 
        });
        toast.success('Password has been reset successfully!');
      } else {
        logger.info('Unexpected response format:', { data });
        toast.success('Password reset completed!');
      }
      
    } catch (error) {
      logger.error('Admin password reset exception:', { 
        error: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : 'No stack trace',
        userId,
        timestamp: new Date().toISOString(),
        errorType: typeof error,
        errorConstructor: error?.constructor?.name
      });
      
      // Only show generic message if we haven't already shown a specific one
      const errorMessage = error instanceof Error ? error.message : String(error);
      if (!errorMessage.includes('User not found') && 
          !errorMessage.includes('Password should be') &&
          !errorMessage.includes('Password must be') &&
          !errorMessage.includes('insufficient privileges') &&
          !errorMessage.includes('Insufficient privileges') &&
          !errorMessage.includes('Company mismatch') &&
          !errorMessage.includes('outside your company') &&
          !errorMessage.includes('Invalid or expired token') &&
          !errorMessage.includes('Server configuration error') &&
          !errorMessage.includes('Unauthorized') &&
          !errorMessage.includes('Failed to reset password')) {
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
    const adminRoles = ['super_admin', 'app_owner', 'hr', 'plant_manager'];
    return adminRoles.includes(userRole);
  }
}; 
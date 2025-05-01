import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner"
import logger from '@/lib/logger';

export const usePasswordActions = () => {
  const resetPassword = async (email: string): Promise<void> => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      
      if (error) {
        logger.error('Password reset error:', { error: error.message });
        toast.error(error.message);
        throw error;
      }
      
      toast.success('Password reset email sent');
    } catch (error) {
      logger.error('Password reset exception:', error);
      toast.error('An unexpected error occurred when sending the password reset email');
      throw error;
    }
  };
  
  const confirmPasswordReset = async (token: string, newPassword: string): Promise<void> => {
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });
      
      if (error) {
        logger.error('Confirm password reset error:', { error: error.message });
        toast.error(error.message);
        throw error;
      }
      
      toast.success('Password has been reset successfully');
    } catch (error) {
      logger.error('Confirm password reset exception:', error);
      toast.error('An unexpected error occurred when resetting the password');
      throw error;
    }
  };

  return {
    resetPassword,
    confirmPasswordReset
  };
};

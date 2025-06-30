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
        
        // Provide more helpful error messages based on common issues
        if (error.message.includes('Email address not authorized')) {
          toast.error('This email is not authorized. Please contact your administrator or configure custom SMTP.');
        } else if (error.message.includes('rate limit')) {
          toast.error('Too many password reset requests. Please wait before trying again.');
        } else {
          toast.error(`Email sending failed: ${error.message}. Please check SMTP configuration.`);
        }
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

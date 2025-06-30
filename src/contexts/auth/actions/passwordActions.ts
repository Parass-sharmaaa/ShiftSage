import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner"
import logger from '@/lib/logger';

export const usePasswordActions = () => {
  const resetPassword = async (email: string): Promise<void> => {
    try {
      // Determine the correct redirect URL
      const currentOrigin = window.location.origin;
      const isLocalhost = currentOrigin.includes('localhost') || currentOrigin.includes('127.0.0.1');
      
      // For production, use the actual domain; for development, use localhost
      const redirectUrl = isLocalhost 
        ? `${currentOrigin}/reset-password`
        : `${currentOrigin}/reset-password`;
      
      logger.info('Attempting password reset for:', { 
        email,
        currentOrigin,
        redirectUrl,
        isLocalhost,
        userAgent: navigator.userAgent
      });
      
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: redirectUrl,
      });
      
      if (error) {
        logger.error('Password reset error details:', { 
          error: error.message,
          code: error.status || 'unknown',
          email: email,
          redirectUrl: redirectUrl,
          timestamp: new Date().toISOString()
        });
        
        // Provide more specific error messages based on error type
        if (error.message.includes('User not found')) {
          toast.error('No account found with this email address');
        } else if (error.message.includes('rate limit')) {
          toast.error('Too many password reset attempts. Please try again later.');
        } else if (error.message.includes('email not confirmed')) {
          toast.error('Please confirm your email address first');
        } else {
          toast.error(`Password reset failed: ${error.message}`);
        }
        throw error;
      }
      
      logger.info('Password reset email sent successfully', {
        email,
        redirectUrl
      });
      toast.success('Password reset email sent! Check your inbox.');
    } catch (error) {
      logger.error('Password reset exception:', { 
        error: error instanceof Error ? error.message : String(error),
        email: email,
        timestamp: new Date().toISOString()
      });
      
      // Only show generic message if we haven't already shown a specific one
      if (!error?.message?.includes('User not found') && 
          !error?.message?.includes('rate limit') && 
          !error?.message?.includes('email not confirmed')) {
        toast.error('An unexpected error occurred when sending the password reset email');
      }
      throw error;
    }
  };

  return {
    resetPassword,
  };
};

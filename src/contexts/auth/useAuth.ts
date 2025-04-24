// Auth hook implementation
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { logger } from '@/utils/logger';

/**
 * Enhanced useAuth hook that uses real Supabase users
 * For development/testing, it automatically logs in as paras@metasage.ai (plant_manager)
 */
export function useAuth() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    // Check for an existing session or use a real user from the database
    const checkSessionOrUseRealUser = async () => {
      try {
        // First try to get an existing session
        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionData?.session?.user) {
          logger.log('[useAuth] Found existing session');
          
          // Get the user profile data to include role and department
          const { data: profileData } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', sessionData.session.user.id)
            .single();
          
          if (profileData) {
            // Combine auth user with profile data
            setUser({
              ...sessionData.session.user,
              role: profileData.role,
              department: profileData.department,
              company_id: profileData.company_id, // Add company_id
              name: profileData.name || `${profileData.first_name || ''} ${profileData.last_name || ''}`.trim()
            });
            logger.log('[useAuth] Set user from session + profile');
          } else {
            setUser(sessionData.session.user);
            logger.log('[useAuth] Set user from session only (no profile found)');
          }
        } else {
          // No session, use a real user from the database for development
          logger.log('[useAuth] No session found, using real user from database');
          
          // Get a real user from the profiles table (paras@metasage.ai)
          const { data: profileData, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('email', 'paras@metasage.ai')
            .single();
          
          if (profileError) {
            logger.error('[useAuth] Error fetching profile:', profileError);
            throw profileError;
          }
          
          if (profileData) {
            // Use the real user data
            setUser({
              id: profileData.id,
              email: profileData.email,
              role: profileData.role,
              department: profileData.department,
              company_id: profileData.company_id, // Add company_id
              name: profileData.name || `${profileData.first_name || ''} ${profileData.last_name || ''}`.trim()
            });
            logger.log('[useAuth] Set user from profile (paras@metasage.ai)');
          } else {
            logger.error('[useAuth] No user found in profiles table');
            setUser(null);
          }
        }
      } catch (error) {
        logger.error('[useAuth] Auth error:', error);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };
    
    checkSessionOrUseRealUser();
  }, []);
  
  return {
    user,
    signIn: () => Promise.resolve(),
    signOut: () => Promise.resolve(),
    isLoading,
    isAuthenticated: !!user,
  };
}

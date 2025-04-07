
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { UserProfile } from "@/types";
import { Session } from "@supabase/supabase-js";
import { AuthState } from "./types";
import { useAuthActions } from "./useAuthActions";
import { toast } from "sonner";

export const useAuthState = (): [
  AuthState,
  ReturnType<typeof useAuthActions>
] => {
  const [state, setState] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
    session: null,
    notifications: [],
    isLoadingAuth: true
  });

  // Create setters for individual state properties
  const setUser = (user: UserProfile | null) => {
    setState(prev => ({ ...prev, user }));
  }
  
  const setIsAuthenticated = (isAuthenticated: boolean) =>
    setState(prev => ({ ...prev, isAuthenticated }));
  
  const setSession = (session: Session | null) =>
    setState(prev => ({ ...prev, session }));
  
  const setNotifications = (notifications: any[]) =>
    setState(prev => ({ ...prev, notifications }));
  
  const setIsLoadingAuth = (isLoadingAuth: boolean) =>
    setState(prev => ({ ...prev, isLoadingAuth }));

  // Create actions with the state setters
  const authActions = useAuthActions(
    setUser,
    setIsAuthenticated,
    setNotifications
  );

  const { fetchUserProfile, fetchNotifications } = authActions;

  // Track if this is the first auth state change
  const [isInitialAuthCheck, setIsInitialAuthCheck] = useState(true);
  
  // Prevent multiple profile fetch attempts for the same user ID
  const [fetchingProfileForId, setFetchingProfileForId] = useState<string | null>(null);

  // Effect to set up auth state listener and check for existing session
  useEffect(() => {
    console.log('Setting up auth state listener');
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, sessionData) => {
        console.log('Auth state changed:', event, sessionData?.user?.id);
        
        // Update session state immediately
        setSession(sessionData);
        
        if (sessionData?.user) {
          // Mark as authenticated right away
          setIsAuthenticated(true);
          
          const userId = sessionData.user.id;
          
          // Prevent multiple fetches for the same user
          if (!fetchingProfileForId || fetchingProfileForId !== userId) {
            setFetchingProfileForId(userId);
            
            // Use the recommended setTimeout approach to avoid RLS recursion
            setTimeout(async () => {
              try {
                const userProfile = await fetchUserProfile(sessionData.user);
                console.log('User profile found:', userProfile);
                
                if (userProfile) {
                  setUser(userProfile);
                  
                  // Update the current user in authActions as well
                  if (authActions.setCurrentUser) {
                    authActions.setCurrentUser(userProfile);
                  }
                  
                  // Only fetch notifications if we have a valid profile
                  const notifications = await fetchNotifications(userId);
                  setNotifications(notifications);
                }
              } catch (error) {
                console.error('Error processing user profile:', error);
              } finally {
                setFetchingProfileForId(null);
                setIsLoadingAuth(false);
                
                // Show success toast for login events (not initial load)
                if (!isInitialAuthCheck && event === 'SIGNED_IN') {
                  toast.success('Logged in successfully');
                }
              }
            }, 0);
          }
        } else {
          // No user, clear state
          setIsAuthenticated(false);
          setUser(null);
          setIsLoadingAuth(false);
        }
        
        // After first auth state change, update flag
        setIsInitialAuthCheck(false);
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
      console.log('Checking existing session:', initialSession ? 'exists' : 'none');
      
      // Update session state
      setSession(initialSession);
      
      if (initialSession?.user) {
        // Mark as authenticated right away
        setIsAuthenticated(true);
        
        const userId = initialSession.user.id;
        
        // Prevent duplicate profile fetches
        setFetchingProfileForId(userId);
        
        // Using setTimeout to avoid infinite recursion with Supabase RLS policies
        setTimeout(async () => {
          try {
            const userProfile = await fetchUserProfile(initialSession.user);
            console.log('Initial user profile:', userProfile);
            
            if (userProfile) {
              setUser(userProfile);
              
              // Update the current user in authActions as well
              if (authActions.setCurrentUser) {
                authActions.setCurrentUser(userProfile);
              }
              
              // Only fetch notifications if we have a valid profile
              const notifications = await fetchNotifications(userId);
              setNotifications(notifications);
            }
          } catch (error) {
            console.error('Error processing initial user profile:', error);
          } finally {
            setFetchingProfileForId(null);
            setIsLoadingAuth(false);
          }
        }, 0);
      } else {
        setIsLoadingAuth(false);
      }
      
      // Initial auth check is complete
      setIsInitialAuthCheck(false);
    }).catch(error => {
      console.error('Failed to get initial session:', error);
      setIsLoadingAuth(false);
      setIsInitialAuthCheck(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return [state, authActions];
};

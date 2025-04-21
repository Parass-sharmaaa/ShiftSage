import { useEffect, useState, useCallback } from "react";

import { supabase } from "@/integrations/supabase/client";
import { UserProfile, Notification } from "@/types";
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
    notifications: [] as Notification[],
    isLoadingAuth: true,
    isLoggingOut: false
  });

  // Create setters for individual state properties
  const setUser = (user: UserProfile | null) => {
    setState(prev => ({ ...prev, user }));
    console.log("DEBUG: User state updated:", user ? {
      id: user.id,
      email: user.email,
      role: user.role,
      companyId: user.companyId,
      companyName: user.companyName
    } : null);
  }
  
  const setIsAuthenticated = (isAuthenticated: boolean) =>
    setState(prev => ({ ...prev, isAuthenticated }));
  
  const setSession = (session: Session | null) =>
    setState(prev => ({ ...prev, session }));
  
  

  const setNotifications = useCallback((notifications: Notification[]) =>
    setState(prev => ({ ...prev, notifications })), []);
  
  const setIsLoadingAuth = (isLoadingAuth: boolean) =>
    setState(prev => ({ ...prev, isLoadingAuth }));

  // Add setter for isLoggingOut
  const setIsLoggingOut = (isLoggingOut: boolean) =>
    setState(prev => ({ ...prev, isLoggingOut }));

  // Create actions with the state setters
  const authActions = useAuthActions(
    setUser,
    setIsAuthenticated,
    setNotifications,
    setIsLoggingOut
  );

  const { fetchUserProfile, fetchNotifications } = authActions;

  // Track if this is the first auth state change
  const [isInitialAuthCheck, setIsInitialAuthCheck] = useState(true);
  
  // Prevent multiple profile fetch attempts for the same user ID
  const [fetchingProfileForId, setFetchingProfileForId] = useState<string | null>(null);

  // Effect to set up auth state listener and check for existing session
  useEffect(() => {
    console.log("DEBUG: Setting up auth state listener");
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, sessionData) => {
        console.log("DEBUG: Auth state change event:", event);
        
        // Update session state immediately
        setSession(sessionData);
        
        if (sessionData?.user) {
          // Mark as authenticated right away
          setIsAuthenticated(true);
          
          const userId = sessionData.user.id;
          console.log("DEBUG: Auth state change - user ID:", userId);
          
          // Prevent multiple fetches for the same user
          if (!fetchingProfileForId || fetchingProfileForId !== userId) {
            setFetchingProfileForId(userId);
            console.log("DEBUG: Fetching profile for user:", userId);
            
            // Use the recommended setTimeout approach to avoid RLS recursion
            setTimeout(async () => {
              try {
                console.log("DEBUG: Starting profile fetch for:", userId);
                const userProfile = await fetchUserProfile(sessionData.user);
                console.log("DEBUG: Profile fetch complete:", userProfile ? "found" : "not found");
                
                if (userProfile) {
                  setUser(userProfile);
                  console.log("DEBUG: User profile set in state:", userProfile.id, "role:", userProfile.role);
                  
                  // Update the current user in authActions as well
                  if (authActions.setCurrentUser) {
                    authActions.setCurrentUser(userProfile);
                    console.log("DEBUG: Updated current user in authActions");
                  }
                  
                  // Only fetch notifications if we have a valid profile
                  const notifications = await fetchNotifications(userId);
                  setNotifications(notifications);
                  console.log("DEBUG: Fetched notifications:", notifications.length);
                }
              } catch (error) {
                console.error('Error processing user profile:', error);
              } finally {
                setFetchingProfileForId(null);
                setIsLoadingAuth(false);
                console.log("DEBUG: Auth loading complete");
                
                // Show success toast for login events (not initial load)
                if (!isInitialAuthCheck && event === 'SIGNED_IN') {
                  toast.success('Logged in successfully', {
                    id: 'login-success'
                  });
                }
              }
            }, 0);
          }
        } else {
          // No user, clear state
          console.log("DEBUG: No user in session, clearing state");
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
      console.log("DEBUG: Initial session check:", initialSession ? "session found" : "no session");
      
      // Update session state
      setSession(initialSession);
      
      if (initialSession?.user) {
        // Mark as authenticated right away
        setIsAuthenticated(true);
        
        const userId = initialSession.user.id;
        console.log("DEBUG: Initial session - user ID:", userId);
        
        // Prevent duplicate profile fetches
        setFetchingProfileForId(userId);
        
        // Using setTimeout to avoid infinite recursion with Supabase RLS policies
        setTimeout(async () => {
          try {
            console.log("DEBUG: Starting initial profile fetch for:", userId);
            const userProfile = await fetchUserProfile(initialSession.user);
            console.log("DEBUG: Initial profile fetch complete:", userProfile ? "found" : "not found");
            
            if (userProfile) {
              setUser(userProfile);
              console.log("DEBUG: Initial user profile set in state with company:", userProfile.companyName);
              
              // Update the current user in authActions as well
              if (authActions.setCurrentUser) {
                authActions.setCurrentUser(userProfile);
                console.log("DEBUG: Updated current user in authActions for initial session");
              }
              
              // Only fetch notifications if we have a valid profile
              const notifications = await fetchNotifications(userId);
              setNotifications(notifications);
              console.log("DEBUG: Fetched initial notifications:", notifications.length);
            }
          } catch (error) {
            console.error('Error processing initial user profile:', error);
          } finally {
            setFetchingProfileForId(null);
            setIsLoadingAuth(false);
            console.log("DEBUG: Initial auth loading complete");
          }
        }, 0);
      } else {
        setIsLoadingAuth(false);
        console.log("DEBUG: No initial session, auth loading complete");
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
  }, [authActions, fetchNotifications, fetchUserProfile, fetchingProfileForId, isInitialAuthCheck, setNotifications]);

  return [state, authActions];
};

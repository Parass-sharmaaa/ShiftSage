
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
    console.log("Setting up auth state listener");
    
    // Timeout to ensure we don't get stuck in loading state
    const loadingTimeout = setTimeout(() => {
      if (state.isLoadingAuth) {
        console.log("Auth loading timeout reached, forcing to non-authenticated state");
        setIsLoadingAuth(false);
        setIsAuthenticated(false);
      }
    }, 5000); // 5 second timeout
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, sessionData) => {
        console.log("Auth state changed:", event);
        
        // Clear the loading timeout since we got an auth state change
        clearTimeout(loadingTimeout);
        
        // Update session state immediately
        setSession(sessionData);
        
        if (sessionData?.user) {
          // Mark as authenticated right away
          setIsAuthenticated(true);
          
          const userId = sessionData.user.id;
          console.log("User authenticated, fetching profile for:", userId);
          
          // Prevent multiple fetches for the same user
          if (!fetchingProfileForId || fetchingProfileForId !== userId) {
            setFetchingProfileForId(userId);
            
            // Use the recommended setTimeout approach to avoid RLS recursion
            setTimeout(async () => {
              try {
                const userProfile = await fetchUserProfile(sessionData.user);
                
                if (userProfile) {
                  console.log("User profile fetched successfully");
                  setUser(userProfile);
                  
                  // Update the current user in authActions as well
                  if (authActions.setCurrentUser) {
                    authActions.setCurrentUser(userProfile);
                  }
                  
                  // Only fetch notifications if we have a valid profile
                  const notifications = await fetchNotifications(userId);
                  setNotifications(notifications);
                } else {
                  console.log("No user profile found, setting authenticated to false");
                  setIsAuthenticated(false);
                }
              } catch (error) {
                console.error('Error processing user profile');
                setIsAuthenticated(false);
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
          console.log("No user in session, not authenticated");
          setIsAuthenticated(false);
          setUser(null);
          setIsLoadingAuth(false);
        }
        
        // After first auth state change, update flag
        setIsInitialAuthCheck(false);
      }
    );

    // Check for existing session
    console.log("Checking for existing session");
    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
      console.log("Initial session check complete:", initialSession ? "Session found" : "No session");
      
      // Update session state
      setSession(initialSession);
      
      if (initialSession?.user) {
        // Mark as authenticated right away
        setIsAuthenticated(true);
        
        const userId = initialSession.user.id;
        console.log("Found existing session, fetching profile for:", userId);
        
        // Prevent duplicate profile fetches
        setFetchingProfileForId(userId);
        
        // Using setTimeout to avoid infinite recursion with Supabase RLS policies
        setTimeout(async () => {
          try {
            const userProfile = await fetchUserProfile(initialSession.user);
            
            if (userProfile) {
              console.log("User profile fetched successfully");
              setUser(userProfile);
              
              // Update the current user in authActions as well
              if (authActions.setCurrentUser) {
                authActions.setCurrentUser(userProfile);
              }
              
              // Only fetch notifications if we have a valid profile
              const notifications = await fetchNotifications(userId);
              setNotifications(notifications);
            } else {
              console.log("No user profile found, setting authenticated to false");
              setIsAuthenticated(false);
            }
          } catch (error) {
            console.error('Error processing initial user profile');
            setIsAuthenticated(false);
          } finally {
            setFetchingProfileForId(null);
            setIsLoadingAuth(false);
          }
        }, 0);
      } else {
        console.log("No initial session found");
        setIsLoadingAuth(false);
      }
      
      // Initial auth check is complete
      setIsInitialAuthCheck(false);
    }).catch(error => {
      console.error('Failed to get initial session:', error);
      setIsLoadingAuth(false);
      setIsInitialAuthCheck(false);
      setIsAuthenticated(false);
    });

    return () => {
      clearTimeout(loadingTimeout);
      subscription.unsubscribe();
    };
  }, []);

  return [state, authActions];
};

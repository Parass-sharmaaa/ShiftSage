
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
  const setUser = (user: UserProfile | null) => 
    setState(prev => ({ ...prev, user }));
  
  const setIsAuthenticated = (isAuthenticated: boolean) =>
    setState(prev => ({ ...prev, isAuthenticated }));
  
  const setSession = (session: Session | null) =>
    setState(prev => ({ ...prev, session }));
  
  const setNotifications = (notifications: any[]) =>
    setState(prev => ({ ...prev, notifications }));
  
  const setIsLoadingAuth = (isLoadingAuth: boolean) =>
    setState(prev => ({ ...prev, isLoadingAuth }));

  // Initialize auth actions with state setters
  const authActions = useAuthActions(
    setUser,
    setIsAuthenticated,
    setNotifications
  );

  const { fetchUserProfile, fetchNotifications, logout } = authActions;

  // Track if this is the first auth state change
  const [isInitialAuthCheck, setIsInitialAuthCheck] = useState(true);

  // Effect to set up auth state listener and check for existing session
  useEffect(() => {
    console.log('Setting up auth state listener');
    
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, sessionData) => {
        console.log('Auth state changed:', event, sessionData?.user?.id);
        
        setSession(sessionData);
        
        if (sessionData?.user) {
          setIsAuthenticated(true);
          
          // Using setTimeout to avoid infinite recursion with Supabase RLS policies
          setTimeout(() => {
            handleUserProfile(sessionData.user.id);
          }, 0);
          
          // Only show success toast if it's not the initial auth check
          // and it's a login event
          if (!isInitialAuthCheck && event === 'SIGNED_IN') {
            toast.success('Logged in successfully');
          }
        } else {
          setIsAuthenticated(false);
          setUser(null);
          setIsLoadingAuth(false);
          
          // Don't show toast on initial load when no session exists
          if (!isInitialAuthCheck && event === 'SIGNED_OUT') {
            // Toast for sign out is already in the logout function
          }
        }
        
        // After first auth state change, update flag
        setIsInitialAuthCheck(false);
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
      console.log('Checking existing session:', initialSession ? 'exists' : 'none');
      
      if (initialSession?.user) {
        setSession(initialSession);
        setIsAuthenticated(true);
        
        // Using setTimeout to avoid infinite recursion with Supabase RLS policies
        setTimeout(() => {
          handleUserProfile(initialSession.user.id);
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

  // Helper function to handle user profile fetching and notification fetching
  const handleUserProfile = async (userId: string) => {
    const userProfile = await fetchUserProfile({ id: userId } as any);
    
    if (userProfile) {
      setUser(userProfile);
      const notifications = await fetchNotifications(userId);
      setNotifications(notifications);
    }
    
    setIsLoadingAuth(false);
  };

  return [state, authActions];
};


import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react'
import { User, UserRole, Notification } from '@/types'
import { useToast } from "@/hooks/use-toast"
import { supabase } from "@/integrations/supabase/client"
import { toast as sonnerToast } from "sonner"
import { Session } from '@supabase/supabase-js'

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
  isAuthenticated: boolean
  notifications: Notification[]
  markNotificationAsRead: (id: string) => void
  unreadNotificationsCount: number
  switchRole: (role: UserRole) => void
  impersonateUser: (userId: string) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const { toast } = useToast()
  
  // Set up the auth state listener for Supabase
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session)
      
      if (session?.user) {
        // Map Supabase user to our User type
        const userData: User = {
          id: session.user.id,
          name: session.user.user_metadata?.name || 'User',
          firstName: session.user.user_metadata?.first_name || 'User',
          lastName: session.user.user_metadata?.last_name || '',
          email: session.user.email || '',
          role: (session.user.user_metadata?.role as UserRole) || 'app_owner',
          department: session.user.user_metadata?.department || 'Administration',
          shift: session.user.user_metadata?.shift || 'Day',
          position: session.user.user_metadata?.position || 'User',
          avatar: session.user.user_metadata?.avatar || '/avatar-1.png',
          isActive: true
        }
        setUser(userData)
      } else {
        setUser(null)
      }
    })
    
    // Check for existing session
    const initializeAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.user) {
        // Set the session
        setSession(session)
        
        // Map Supabase user to our User type
        const userData: User = {
          id: session.user.id,
          name: session.user.user_metadata?.name || 'User',
          firstName: session.user.user_metadata?.first_name || 'User',
          lastName: session.user.user_metadata?.last_name || '',
          email: session.user.email || '',
          role: (session.user.user_metadata?.role as UserRole) || 'app_owner',
          department: session.user.user_metadata?.department || 'Administration',
          shift: session.user.user_metadata?.shift || 'Day',
          position: session.user.user_metadata?.position || 'User',
          avatar: session.user.user_metadata?.avatar || '/avatar-1.png',
          isActive: true
        }
        setUser(userData)
      }
    }
    
    initializeAuth()
    
    return () => {
      subscription.unsubscribe()
    }
  }, [])
  
  const loadNotifications = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
      
      if (error) {
        console.error('Error loading notifications:', error)
        return
      }
      
      if (data) {
        setNotifications(data)
      }
    } catch (error) {
      console.error('Error loading notifications:', error)
    }
  }

  const markNotificationAsRead = async (id: string) => {
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ read: true })
        .eq('id', id)
      
      if (error) {
        console.error('Error marking notification as read:', error)
        return
      }
      
      setNotifications(prevNotifications => 
        prevNotifications.map(notification => 
          notification.id === id 
            ? { ...notification, read: true } 
            : notification
        )
      )
    } catch (error) {
      console.error('Error marking notification as read:', error)
    }
  }

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      
      if (error) {
        toast({
          title: "Login failed",
          description: error.message,
          variant: "destructive"
        })
        return false
      }
      
      toast({
        title: "Login successful",
        description: "Welcome back!",
      })
      
      return true
    } catch (error) {
      console.error('Login error:', error)
      toast({
        title: "Login error",
        description: "An unexpected error occurred",
        variant: "destructive"
      })
      return false
    }
  }

  const logout = async () => {
    try {
      await supabase.auth.signOut()
      setUser(null)
      setNotifications([])
      toast({
        title: "Logged out",
        description: "You have been successfully logged out"
      })
    } catch (error) {
      console.error('Logout error:', error)
      toast({
        title: "Logout error",
        description: "An error occurred during logout",
        variant: "destructive"
      })
    }
  }

  const switchRole = (role: UserRole) => {
    if (!user) return;
    
    // Since we're using Supabase auth, this would need to update the user's role in their metadata
    // This is just a placeholder for demo purposes
    sonnerToast.success(`Role switching is disabled when using Supabase authentication`);
  }

  const impersonateUser = (userId: string) => {
    if (!user || user.role !== 'app_owner') return;
    
    // Since we're using Supabase auth, impersonation would require admin privileges
    sonnerToast.success(`User impersonation is disabled when using Supabase authentication`);
  }

  const unreadNotificationsCount = notifications.filter(n => !n.read).length

  // When the user is set, load their notifications
  useEffect(() => {
    if (user) {
      loadNotifications(user.id)
    }
  }, [user])

  return (
    <AuthContext.Provider value={{ 
      user, 
      login, 
      logout, 
      isAuthenticated: !!user,
      notifications,
      markNotificationAsRead,
      unreadNotificationsCount,
      switchRole,
      impersonateUser
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

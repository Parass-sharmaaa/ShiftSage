
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react'
import { User, UserRole, Notification } from '@/types'
import { useToast } from "@/hooks/use-toast"
import { supabase } from "@/integrations/supabase/client"
import { toast as sonnerToast } from "sonner"

// Mock data for initial development
const mockUsers: User[] = [
  {
    id: '1',
    name: 'John Employee',
    email: 'john@example.com',
    role: 'employee',
    department: 'Production',
    shift: 'Morning',
    position: 'Assembler',
    avatar: '/avatar-1.png'
  },
  {
    id: '2',
    name: 'Mary Manager',
    email: 'mary@example.com',
    role: 'manager',
    department: 'Production',
    shift: 'Morning',
    position: 'Line Manager',
    avatar: '/avatar-2.png'
  },
  {
    id: '3',
    name: 'Steve Senior',
    email: 'steve@example.com',
    role: 'senior_management',
    department: 'Operations',
    shift: 'Day',
    position: 'Operations Director',
    avatar: '/avatar-3.png'
  },
  {
    id: '4',
    name: 'Admin User',
    email: 'admin@example.com',
    role: 'administrator',
    department: 'IT',
    shift: 'Day',
    position: 'System Administrator',
    avatar: '/avatar-4.png'
  }
]

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
  isAuthenticated: boolean
  notifications: Notification[]
  markNotificationAsRead: (id: string) => void
  unreadNotificationsCount: number
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const { toast } = useToast()

  // Mock user session creation to work with Supabase RLS
  const setupSupabaseUser = async (selectedUser: User) => {
    // Sign in as the selected user with dummy email/password to initialize session
    const tempEmail = `${selectedUser.email.split('@')[0]}${Date.now()}@example.com`
    
    try {
      // First ensure we're signed out
      await supabase.auth.signOut()
      
      // Create a new account with the mock user's data
      const { data, error } = await supabase.auth.signInWithPassword({
        email: selectedUser.email,  // Use the consistent email for login
        password: 'password',      // Default password for all mock users
      })
      
      if (error) {
        // If sign in fails because user doesn't exist, sign up
        if (error.message.includes('Invalid login credentials')) {
          const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
            email: selectedUser.email,
            password: 'password',
            options: {
              data: {
                name: selectedUser.name,
                role: selectedUser.role,
                department: selectedUser.department,
                shift: selectedUser.shift,
                position: selectedUser.position,
                avatar: selectedUser.avatar
              }
            }
          })
          
          if (signUpError) {
            console.error('Error creating user:', signUpError)
            return
          }
          
          console.log('Created new user in Supabase')
        } else {
          console.error('Error signing in:', error)
          return
        }
      }
      
      // If we got this far, we have a Supabase session
      console.log('Supabase auth session established')
    } catch (error) {
      console.error('Supabase auth error:', error)
    }
  }
  
  // Auto-login with the employee user
  useEffect(() => {
    async function init() {
      const defaultUser = mockUsers[0]  // Default to John (employee)
      setUser(defaultUser)
      await setupSupabaseUser(defaultUser)
      
      // Load notifications for the user
      loadNotifications(defaultUser.id)
    }
    
    init()
  }, [])

  // Setup real-time subscription for notifications
  useEffect(() => {
    if (!user) return
    
    // Subscribe to notifications table changes
    const notificationsChannel = supabase
      .channel('public:notifications')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${user.id}`
      }, (payload) => {
        const newNotification = {
          id: payload.new.id,
          userId: payload.new.user_id,
          title: payload.new.title,
          message: payload.new.message,
          read: payload.new.read,
          createdAt: payload.new.created_at
        }
        
        // Update notifications state
        setNotifications(prev => [newNotification, ...prev])
        
        // Show a toast notification
        sonnerToast(newNotification.title, {
          description: newNotification.message,
          position: 'top-right'
        })
      })
      .subscribe()
    
    // Cleanup subscription on component unmount
    return () => {
      supabase.removeChannel(notificationsChannel)
    }
  }, [user])

  const loadNotifications = async (userId: string) => {
    if (!userId) return
    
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
        const formattedNotifications: Notification[] = data.map(item => ({
          id: item.id,
          userId: item.user_id,
          title: item.title,
          message: item.message,
          read: item.read,
          createdAt: item.created_at
        }))
        
        setNotifications(formattedNotifications)
      }
    } catch (error) {
      console.error('Error:', error)
    }
  }

  const markNotificationAsRead = async (id: string) => {
    // Update locally first for immediate UI feedback
    setNotifications(prevNotifications => 
      prevNotifications.map(notification => 
        notification.id === id 
          ? { ...notification, read: true } 
          : notification
      )
    )
    
    // Update in Supabase
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ read: true })
        .eq('id', id)
      
      if (error) {
        console.error('Error marking notification as read:', error)
        
        // Revert the local state change if the update failed
        setNotifications(prevNotifications => 
          prevNotifications.map(notification => 
            notification.id === id && notification.read
              ? { ...notification, read: false } 
              : notification
          )
        )
      }
    } catch (error) {
      console.error('Error:', error)
    }
  }

  const login = async (email: string, password: string): Promise<boolean> => {
    // This is a mock implementation that would be replaced with actual API calls
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 800))
      
      // Find user by email (in a real app, this would be an API call)
      const foundUser = mockUsers.find(u => u.email.toLowerCase() === email.toLowerCase())
      
      if (foundUser && password === 'password') { // Simple password check for mock data
        setUser(foundUser)
        
        // Set up Supabase session for this user
        await setupSupabaseUser(foundUser)
        
        // Load notifications for the user
        loadNotifications(foundUser.id)
        
        toast({
          title: "Login successful",
          description: `Welcome back, ${foundUser.name}!`,
        })
        return true
      } else {
        toast({
          title: "Login failed",
          description: "Invalid email or password",
          variant: "destructive"
        })
        return false
      }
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
    // Sign out from Supabase
    await supabase.auth.signOut()
    
    setUser(null)
    setNotifications([])
    toast({
      title: "Logged out",
      description: "You have been successfully logged out"
    })
  }

  const unreadNotificationsCount = notifications.filter(n => !n.read).length

  return (
    <AuthContext.Provider value={{ 
      user, 
      login, 
      logout, 
      isAuthenticated: !!user,
      notifications,
      markNotificationAsRead,
      unreadNotificationsCount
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

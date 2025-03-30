import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react'
import { User, UserRole, Notification } from '@/types'
import { useToast } from "@/hooks/use-toast"
import { supabase } from "@/integrations/supabase/client"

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

// Mock notifications for initial development
const mockNotifications: Notification[] = [
  {
    id: '1',
    userId: '1',
    title: 'Overtime Request Approved',
    message: 'Your overtime request for March 15 has been approved.',
    read: false,
    createdAt: new Date().toISOString()
  },
  {
    id: '2',
    userId: '1',
    title: 'Schedule Updated',
    message: 'Your work schedule for next week has been updated.',
    read: false,
    createdAt: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: '3',
    userId: '2',
    title: 'New Overtime Request',
    message: 'John Employee submitted a new overtime request.',
    read: false,
    createdAt: new Date(Date.now() - 172800000).toISOString()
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

  const loadNotifications = (userId: string) => {
    // In a real app this would fetch from Supabase
    // For now using mock data
    const userNotifications = mockNotifications.filter(
      notification => notification.userId === userId
    )
    setNotifications(userNotifications)
  }

  const markNotificationAsRead = (id: string) => {
    setNotifications(prevNotifications => 
      prevNotifications.map(notification => 
        notification.id === id 
          ? { ...notification, read: true } 
          : notification
      )
    )
    
    // In a real app, this would update the database
    // supabase.from('notifications').update({ read: true }).eq('id', id)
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

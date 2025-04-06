
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react'
import { User, UserRole, Notification } from '@/types'
import { useToast } from "@/hooks/use-toast"
import { supabase } from "@/integrations/supabase/client"
import { toast as sonnerToast } from "sonner"

// Mock data for initial development
const mockUsers: User[] = [
  {
    id: '1',
    name: 'Joseph Department',
    firstName: 'Joseph',
    lastName: 'Department',
    email: 'joseph@example.com',
    role: 'department_head',
    department: 'Production',
    shift: 'Morning',
    position: 'Department Head',
    avatar: '/avatar-1.png',
    isActive: true
  },
  {
    id: '2',
    name: 'Wong Manager',
    firstName: 'Wong',
    lastName: 'Manager',
    email: 'wong@example.com',
    role: 'plant_manager',
    department: 'Production',
    shift: 'Morning',
    position: 'Plant Manager',
    avatar: '/avatar-2.png',
    isActive: true
  },
  {
    id: '3',
    name: 'Harry HR',
    firstName: 'Harry',
    lastName: 'HR',
    email: 'harry@example.com',
    role: 'hr',
    department: 'Human Resources',
    shift: 'Day',
    position: 'HR Director',
    avatar: '/avatar-3.png',
    isActive: true
  },
  {
    id: '4',
    name: 'Super Admin',
    firstName: 'Super',
    lastName: 'Admin',
    email: 'admin@example.com',
    role: 'super_admin',
    department: 'Administration',
    shift: 'Day',
    position: 'Administrator',
    avatar: '/avatar-4.png',
    isActive: true
  },
  {
    id: '5',
    name: 'Unmukt MetaSage',
    firstName: 'Unmukt',
    lastName: 'MetaSage',
    email: 'unmukt@metasage.ai',
    role: 'app_owner',
    department: 'MetaSage',
    shift: 'Day',
    position: 'App Owner',
    avatar: '/avatar-5.png',
    isActive: true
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
  switchRole: (role: UserRole) => void
  impersonateUser: (userId: string) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const { toast } = useToast()

  const setupMockUser = async (selectedUser: User) => {
    setUser(selectedUser)
    console.log('Using mock user:', selectedUser.name)
    
    const mockNotifications: Notification[] = [
      {
        id: '1',
        user_id: selectedUser.id,
        title: 'Welcome',
        message: 'Welcome to ShiftSage Overtime Management',
        read: false,
        created_at: new Date().toISOString()
      }
    ]
    
    setNotifications(mockNotifications)
  }
  
  // Auto-login for development purposes
  useEffect(() => {
    // For development - auto login as plant manager
    // In production, this would be removed and users would need to log in
    async function init() {
      // Don't auto-login in this version since we want to test the login page
      // const defaultUser = mockUsers[1]  // Default to Wong (plant manager)
      // await setupMockUser(defaultUser)
      console.log('No auto-login, waiting for user credentials')
    }
    
    init()
  }, [])
  
  const loadNotifications = async (userId: string) => {
    console.log('Would load notifications for user ID:', userId)
  }

  const markNotificationAsRead = async (id: string) => {
    setNotifications(prevNotifications => 
      prevNotifications.map(notification => 
        notification.id === id 
          ? { ...notification, read: true } 
          : notification
      )
    )
    
    console.log('Marked notification as read:', id)
  }

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      // Simulate a delay to mimic API call
      await new Promise(resolve => setTimeout(resolve, 800))
      
      const foundUser = mockUsers.find(u => u.email.toLowerCase() === email.toLowerCase())
      
      if (foundUser && password === 'password') {
        await setupMockUser(foundUser)
        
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
    setUser(null)
    setNotifications([])
    toast({
      title: "Logged out",
      description: "You have been successfully logged out"
    })
  }

  const switchRole = (role: UserRole) => {
    if (!user) return;
    
    const targetUser = mockUsers.find(u => u.role === role);
    if (targetUser) {
      setupMockUser(targetUser);
      sonnerToast.success(`Switched to ${targetUser.name} (${role} role)`);
    }
  }

  const impersonateUser = (userId: string) => {
    if (!user || user.role !== 'app_owner') return;
    
    const targetUser = mockUsers.find(u => u.id === userId);
    if (targetUser) {
      setupMockUser(targetUser);
      sonnerToast.success(`Now logged in as ${targetUser.name}`);
    }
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

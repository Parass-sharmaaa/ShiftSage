
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react'
import { User, UserRole } from '@/types'
import { useToast } from "@/hooks/use-toast"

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
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const { toast } = useToast()

  // Auto-login with the employee user
  useEffect(() => {
    setUser(mockUsers[0]) // Default to John (employee)
  }, [])

  const login = async (email: string, password: string): Promise<boolean> => {
    // This is a mock implementation that would be replaced with actual API calls
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 800))
      
      // Find user by email (in a real app, this would be an API call)
      const foundUser = mockUsers.find(u => u.email.toLowerCase() === email.toLowerCase())
      
      if (foundUser && password === 'password') { // Simple password check for mock data
        setUser(foundUser)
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
      toast({
        title: "Login error",
        description: "An unexpected error occurred",
        variant: "destructive"
      })
      return false
    }
  }

  const logout = () => {
    setUser(null)
    toast({
      title: "Logged out",
      description: "You have been successfully logged out"
    })
  }

  return (
    <AuthContext.Provider value={{ 
      user, 
      login, 
      logout, 
      isAuthenticated: !!user 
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

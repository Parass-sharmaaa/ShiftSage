
import { User } from "@/types"

// This helper function converts the UserProfile from AuthContext to a User type
export const userProfileToUser = (userProfile: any): User | null => {
  if (!userProfile) return null
  
  return {
    id: userProfile.id || '',
    name: userProfile.name || userProfile.username || '',
    email: userProfile.email || '',
    role: userProfile.role || 'employee',
    department: userProfile.department || '',
  }
}

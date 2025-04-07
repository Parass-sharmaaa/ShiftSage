
import { User } from "@/types"

// This helper function converts the UserProfile from AuthContext to a User type
export const userProfileToUser = (userProfile: any): User | null => {
  if (!userProfile) return null
  
  console.log("DEBUG: Converting user profile to User type:", {
    id: userProfile.id,
    name: userProfile.name,
    companyId: userProfile.companyId,
    companyName: userProfile.companyName
  });
  
  return {
    id: userProfile.id || '',
    name: userProfile.name || userProfile.username || '',
    email: userProfile.email || '',
    role: userProfile.role || 'employee',
    department: userProfile.department || '',
    companyId: userProfile.companyId || null,
    companyName: userProfile.companyName || null
  }
}

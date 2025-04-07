
import { User, UserProfile } from "@/types";

/**
 * Converts a UserProfile from AuthContext to a User type
 * for use in components that expect a User
 */
export function userProfileToUser(profile: UserProfile | null): User | null {
  if (!profile) return null;
  
  return {
    id: profile.id,
    email: profile.email,
    name: profile.name,
    firstName: profile.firstName || profile.name.split(' ')[0],
    lastName: profile.lastName || profile.name.split(' ')[1] || '',
    role: profile.role,
    department: profile.department,
    position: profile.position,
    shift: profile.shift,
    avatar: profile.avatar,
    isActive: profile.isActive === undefined ? true : profile.isActive,
  };
}

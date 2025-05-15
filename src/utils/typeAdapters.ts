import { User } from "@/types"

// This helper function converts the UserProfile from AuthContext to a User type
export const userProfileToUser = (userProfile: unknown): User | null => {
  if (
    typeof userProfile === 'object' &&
    userProfile !== null &&
    'id' in userProfile &&
    'name' in userProfile &&
    'email' in userProfile &&
    'role' in userProfile &&
    'department' in userProfile &&
    'companyId' in userProfile &&
    'companyName' in userProfile
  ) {
    const up = userProfile as {
      id: string;
      name: string;
      email: string;
      role: string;
      department: string | string[];
      companyId: string;
      companyName: string;
    };
    return {
      id: up.id,
      name: up.name,
      email: up.email,
      role: up.role,
      department: Array.isArray(up.department) ? up.department : (typeof up.department === 'string' && up.department ? [up.department] : []),
      companyId: up.companyId,
      companyName: up.companyName
    };
  }
  return null;
}

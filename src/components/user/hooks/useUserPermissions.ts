
export const useUserPermissions = (user: any) => {
  // Check if user has permission to create user accounts
  const canCreateUsers = user && ['app_owner', 'super_admin', 'hr'].includes(user.role);
  
  return { canCreateUsers };
};

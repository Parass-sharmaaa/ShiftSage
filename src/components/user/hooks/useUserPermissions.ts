
import { UserRole } from "@/types";

interface User {
  id?: string;
  role?: UserRole;
  companyId?: string | null;
}

export const useUserPermissions = (user: User | null) => {
  // Check if user has permission to create user accounts
  const canCreateUsers = user && ['app_owner', 'super_admin', 'hr'].includes(user.role as string);
  
  // Check if user can manage all companies
  const canManageAllCompanies = user && user.role === 'app_owner';
  
  // Check if user can manage their own company
  const canManageCompany = user && ['app_owner', 'super_admin', 'hr'].includes(user.role as string);
  
  // Check if user can approve overtime requests
  const canApproveOvertime = user && ['app_owner', 'super_admin', 'plant_manager', 'department_head'].includes(user.role as string);
  
  // Check if user can approve high threshold overtime requests (typically requiring VP approval)
  const canApproveHighThresholdOvertime = user && ['app_owner', 'super_admin'].includes(user.role as string);
  
  // Check if user can view analytics
  const canViewAnalytics = user && ['app_owner', 'super_admin', 'hr', 'plant_manager', 'department_head'].includes(user.role as string);
  
  // Check if user can view company-wide analytics
  const canViewCompanyWideAnalytics = user && ['app_owner', 'super_admin', 'hr', 'plant_manager'].includes(user.role as string);
  
  // Check if user can manage system settings
  const canManageSettings = user && ['app_owner', 'super_admin', 'hr'].includes(user.role as string);
  
  // Check if user can impersonate other users
  const canImpersonateUsers = user && ['app_owner', 'super_admin'].includes(user.role as string);

  return { 
    canCreateUsers,
    canManageAllCompanies,
    canManageCompany,
    canApproveOvertime,
    canApproveHighThresholdOvertime,
    canViewAnalytics,
    canViewCompanyWideAnalytics,
    canManageSettings,
    canImpersonateUsers
  };
};

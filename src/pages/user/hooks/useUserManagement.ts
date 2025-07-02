import { useState, useCallback, useEffect } from "react";
import { toast } from "sonner";
import { UserRole } from "@/types";
import { supabase } from "@/integrations/supabase/client"
import logger from '@/lib/logger';
import { useAuth } from "@/contexts/auth";
import { adminPasswordResetService } from "@/services/adminPasswordResetService";

// Type definition for User (system user from profiles table)
export interface SystemUser extends Record<string, unknown> {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  position: string;
  status: string;
  company_id?: string;
  created_at?: string;
  updated_at?: string;
}

export function useUserManagement() {
  const { user: currentUser } = useAuth();
  
  // State management
  const [activeTab, setActiveTab] = useState("users");
  const [isProfileDialogOpen, setIsProfileDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isChangeDeptDialogOpen, setIsChangeDeptDialogOpen] = useState(false);
  const [isChangeStatusDialogOpen, setIsChangeStatusDialogOpen] = useState(false);
  const [isPasswordResetDialogOpen, setIsPasswordResetDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<null | SystemUser>(null);
  const [isNewUserDialogOpen, setIsNewUserDialogOpen] = useState(false);
  const [users, setUsers] = useState<SystemUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch users from profiles table
  const fetchUsers = useCallback(async () => {
    if (!currentUser?.companyId) return;
    
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('company_id', currentUser.companyId)
        .order('name');
      
      if (error) throw error;
      
      const transformedUsers: SystemUser[] = (data || []).map(profile => {
        // Only department heads should have specific departments assigned
        const isDepartmentHead = profile.role === "department_head";
        const userDepartment = isDepartmentHead 
          ? (Array.isArray(profile.department) ? profile.department.join(', ') : (profile.department || ''))
          : '';

        return {
          id: profile.id,
          name: profile.name || `${profile.first_name || ''} ${profile.last_name || ''}`.trim() || 'Unknown',
          email: profile.email || '',
          role: profile.role as UserRole,
          department: userDepartment,
          position: profile.position || '',
          status: profile.status || 'active',
          company_id: profile.company_id,
          created_at: profile.created_at,
          updated_at: profile.updated_at
        };
      });
      
      setUsers(transformedUsers);
    } catch (error) {
      logger.error('Failed to fetch users', { error });
      toast.error('Failed to fetch users');
    } finally {
      setIsLoading(false);
    }
  }, [currentUser?.companyId]);

  // Fetch users on mount and when currentUser changes
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // User action handlers
  const viewUserProfile = useCallback((user: SystemUser) => {
    logger.debug('Opening user profile dialog', { user });
    setSelectedUser(user);
    setIsProfileDialogOpen(true);
  }, []);

  const handleEditUser = useCallback((user: SystemUser) => {
    logger.debug('Opening edit user dialog', { user });
    setSelectedUser(user);
    setIsEditDialogOpen(true);
  }, []);

  const openChangeDepartmentDialog = useCallback((user: SystemUser) => {
    logger.debug('Opening change department dialog', { user });
    setSelectedUser(user);
    setIsChangeDeptDialogOpen(true);
  }, []);

  const openChangeStatusDialog = useCallback((user: SystemUser) => {
    logger.debug('Opening change status dialog', { user });
    setSelectedUser(user);
    setIsChangeStatusDialogOpen(true);
  }, []);

  const handlePasswordReset = useCallback((user: SystemUser) => {
    logger.debug('Opening password reset dialog', { user });
    setSelectedUser(user);
    setIsPasswordResetDialogOpen(true);
  }, []);

  const onResetPassword = useCallback(async (userId: string, newPassword: string): Promise<void> => {
    await adminPasswordResetService.resetUserPassword(userId, newPassword);
  }, []);

  // Function that matches the component signature expectation
  const onResetPasswordFromUser = useCallback((user: SystemUser) => {
    handlePasswordReset(user);
  }, [handlePasswordReset]);

  // Data update handlers
  const saveEditedUser = async (updatedUser: SystemUser) => {
    try {
      logger.debug('Saving edited user', { updatedUser });
      
      // Only assign department if the user is a department head
      const isDepartmentHead = updatedUser.role === 'department_head';
      const assignedDepartment = isDepartmentHead ? updatedUser.department : '';
      
      const { error } = await supabase
        .from('profiles')
        .update({
          name: updatedUser.name,
          email: updatedUser.email,
          role: updatedUser.role,
          department: assignedDepartment,
          position: updatedUser.position,
          status: updatedUser.status,
          updated_at: new Date().toISOString()
        })
        .eq('id', updatedUser.id);
      
      if (error) throw error;
      
      // Refresh the users list
      await fetchUsers();
      setIsEditDialogOpen(false);
      toast.success("User information updated successfully");
    } catch (error) {
      logger.error('Failed to update user information', { error });
      toast.error('Failed to update user information');
    }
  };

  const saveDepartmentChange = async (userId: string, newDepartment: string, reason?: string) => {
    try {
      logger.debug('Saving department change', { userId, newDepartment, reason });
      
      // Check if the user is a department head
      const user = users.find(u => u.id === userId);
      if (!user || user.role !== 'department_head') {
        toast.error('Only department heads can have departments assigned');
        return;
      }
      
      const displayDepartment = newDepartment === "" ? "Unassigned" : newDepartment;
      
      const { error } = await supabase
        .from('profiles')
        .update({ 
          department: newDepartment,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId);
        
      if (error) throw error;
      
      await fetchUsers();
      setIsChangeDeptDialogOpen(false);
      toast.success(`Department changed to ${displayDepartment} successfully`);
    } catch (error) {
      logger.error('Failed to change department', { error });
      toast.error('Failed to change department');
    }
  };

  const saveStatusChange = async (userId: string, newStatus: string, reason?: string) => {
    try {
      logger.debug('Saving status change', { userId, newStatus, reason });
      
      const { data, error } = await supabase
        .from('profiles')
        .update({ 
          status: newStatus,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId)
        .select('*');
        
      if (error) {
        logger.error('Database error while changing status:', { error });
        throw error;
      }
      
      logger.debug('Status change successful, affected rows:', { data });
      
      await fetchUsers();
      setIsChangeStatusDialogOpen(false);
      toast.success(`Status changed to ${newStatus} successfully`);
    } catch (error) {
      logger.error('Failed to change status', { error, userId, newStatus });
      toast.error('Failed to change status');
    }
  };

  // Dialog close handlers
  const handleProfileDialogClose = (open: boolean) => {
    setIsProfileDialogOpen(open);
    if (!open) {
      setSelectedUser(null);
    }
  };

  const handleEditDialogClose = (open: boolean) => {
    setIsEditDialogOpen(open);
    if (!open) {
      setSelectedUser(null);
    }
  };

  const handleChangeDeptDialogClose = (open: boolean) => {
    setIsChangeDeptDialogOpen(open);
    if (!open) {
      setSelectedUser(null);
    }
  };

  const handleChangeStatusDialogClose = (open: boolean) => {
    setIsChangeStatusDialogOpen(open);
    if (!open) {
      setSelectedUser(null);
    }
  };

  const handlePasswordResetDialogClose = (open: boolean) => {
    setIsPasswordResetDialogOpen(open);
    if (!open) {
      setSelectedUser(null);
    }
  };

  const handleNewUserDialogClose = (open: boolean) => {
    setIsNewUserDialogOpen(open);
  };

  // Add user function for creating new users
  const addUser = async (userData: Partial<Omit<SystemUser, 'id'>> & { email: string; name: string; role: string }) => {
    try {
      logger.debug('Adding new user', { userData });
      
      // First, create the user account in Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email: userData.email,
        password: 'DefaultPassword123!', // Use a default password - admin should reset it
        email_confirm: true
      });

      if (authError) throw authError;

      // Then update the profile with additional information
      // Only assign department if the user is a department head
      const isDepartmentHead = userData.role === 'department_head';
      const assignedDepartment = isDepartmentHead ? (userData.department || '') : '';
      
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          name: userData.name,
          role: userData.role,
          department: assignedDepartment,
          position: userData.position || '',
          status: userData.status || 'active',
          company_id: currentUser?.companyId,
          updated_at: new Date().toISOString()
        })
        .eq('id', authData.user.id);

      if (profileError) throw profileError;

      // Refresh the users list
      await fetchUsers();
      setIsNewUserDialogOpen(false);
      toast.success("User created successfully. Default password: DefaultPassword123!");
    } catch (error) {
      logger.error('Failed to create user', { error });
      toast.error('Failed to create user');
      throw error;
    }
  };

  return {
    activeTab,
    setActiveTab,
    users,
    isLoading,
    isProfileDialogOpen,
    isEditDialogOpen,
    isChangeDeptDialogOpen,
    isChangeStatusDialogOpen,
    isPasswordResetDialogOpen,
    selectedUser,
    viewUserProfile,
    handleEditUser,
    openChangeDepartmentDialog,
    openChangeStatusDialog,
    handlePasswordReset,
    onResetPassword: onResetPasswordFromUser, // Export the correct signature
    onResetPasswordInternal: onResetPassword, // Keep the original for dialog use
    saveEditedUser,
    saveDepartmentChange,
    saveStatusChange,
    handleProfileDialogClose,
    handleEditDialogClose,
    handleChangeDeptDialogClose,
    handleChangeStatusDialogClose,
    handlePasswordResetDialogClose,
    isNewUserDialogOpen,
    handleNewUserDialogClose,
    addUser,
    fetchUsers
  };
} 
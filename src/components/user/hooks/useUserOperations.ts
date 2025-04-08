
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { UserRole } from "@/types";

interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  position: string;
  shift: string;
  status: string;
  residency: string;
}

export const useUserOperations = (users: User[], setUsers: React.Dispatch<React.SetStateAction<User[]>>) => {
  const handleRoleChange = async (userId: string, newRole: UserRole) => {
    try {
      const { error } = await supabase
        .from('employees')
        .update({ role: newRole })
        .eq('id', userId);
      
      if (error) throw error;
      
      setUsers(users.map(user => 
        user.id === userId ? { ...user, role: newRole } : user
      ));
      
      toast.success("User role updated successfully");
    } catch (error) {
      console.error("Error updating role:", error);
      toast.error("Failed to update user role");
    }
  };
  
  const handleDepartmentChange = async (userId: string, newDepartment: string) => {
    try {
      const { error } = await supabase
        .from('employees')
        .update({ department: newDepartment })
        .eq('id', userId);
      
      if (error) throw error;
      
      setUsers(users.map(user => 
        user.id === userId ? { ...user, department: newDepartment } : user
      ));
      
      toast.success("User department updated successfully");
    } catch (error) {
      console.error("Error updating department:", error);
      toast.error("Failed to update user department");
    }
  };
  
  const saveEditedUser = async (editUser: User | null) => {
    if (!editUser) return;
    
    try {
      // Split name into first and last name
      const nameParts = editUser.name.split(' ');
      const firstName = nameParts[0];
      const lastName = nameParts.slice(1).join(' ');
      
      const { error } = await supabase
        .from('employees')
        .update({
          first_name: firstName,
          last_name: lastName,
          email: editUser.email,
          role: editUser.role,
          department: editUser.department,
          position: editUser.position,
          shift: editUser.shift,
          status: editUser.status,
          residency: editUser.residency
        })
        .eq('id', editUser.id);
      
      if (error) throw error;
      
      setUsers(users.map(user => 
        user.id === editUser.id ? editUser : user
      ));
      
      toast.success("User information updated successfully");
      return true;
    } catch (error) {
      console.error("Error updating user:", error);
      toast.error("Failed to update user information");
      return false;
    }
  };
  
  const createNewUser = async (userData: Omit<User, 'id'>, canCreateUsers: boolean) => {
    // Check if user has permission to create users
    if (!canCreateUsers) {
      toast.error("You don't have permission to create users");
      return false;
    }
    
    try {
      // Split name into first and last name
      const nameParts = userData.name.split(' ');
      const firstName = nameParts[0];
      const lastName = nameParts.slice(1).join(' ');
      
      const newUserData = {
        first_name: firstName,
        last_name: lastName,
        email: userData.email,
        role: userData.role,
        department: userData.department,
        position: userData.position,
        shift: userData.shift,
        status: userData.status || 'Active',
        residency: userData.residency || 'Resident'
      };
      
      const { data, error } = await supabase
        .from('employees')
        .insert(newUserData)
        .select();
      
      if (error) throw error;
      
      if (data && data[0]) {
        const newUser: User = {
          id: data[0].id,
          name: userData.name,
          email: userData.email,
          role: userData.role,
          department: userData.department,
          position: userData.position,
          shift: userData.shift,
          status: userData.status || 'Active',
          residency: userData.residency || 'Resident'
        };
        
        setUsers([...users, newUser]);
        
        toast.success("New user added successfully");
        return true;
      }
      
      return false;
    } catch (error) {
      console.error("Error creating user:", error);
      toast.error("Failed to add new user");
      return false;
    }
  };
  
  const deleteUser = async (userId: string) => {
    if (confirm("Are you sure you want to delete this user?")) {
      try {
        const { error } = await supabase
          .from('employees')
          .delete()
          .eq('id', userId);
        
        if (error) throw error;
        
        setUsers(users.filter(user => user.id !== userId));
        toast.success("User deleted successfully");
      } catch (error) {
        console.error("Error deleting user:", error);
        toast.error("Failed to delete user");
      }
    }
  };

  return {
    handleRoleChange,
    handleDepartmentChange,
    saveEditedUser,
    createNewUser,
    deleteUser
  };
};

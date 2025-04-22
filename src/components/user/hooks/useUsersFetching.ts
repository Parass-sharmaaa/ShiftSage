import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { UserRole } from "@/types"
import { logger } from '@/utils/logger';;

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

export const useUsersFetching = (user: unknown) => {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    fetchUsers();
  }, [user]);

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      
      // Fetch users from profiles table where role is not 'employee'
      const { data, error } = await supabase
        .from('employees')
        .select('*')
        .not('role', 'eq', 'employee');
      
      if (error) {
        throw error;
      }
      
      const formattedUsers = data?.map(u => ({
        id: u.id,
        name: `${u.first_name} ${u.last_name}`,
        email: u.email,
        role: u.role as UserRole,
        department: u.department || '',
        position: u.position || '',
        shift: u.shift || '',
        status: u.status || 'Active',
        residency: u.residency || 'Resident'
      })) || [];
      
      setUsers(formattedUsers);
      logger.log(`Loaded ${formattedUsers.length} users from Supabase`);
    } catch (error) {
      logger.error('Error loading user data:', error);
      toast.error('Failed to load users');
    } finally {
      setIsLoading(false);
    }
  };

  return {
    users,
    setUsers,
    isLoading,
    fetchUsers
  };
};

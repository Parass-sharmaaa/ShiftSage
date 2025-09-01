import { supabase } from "@/integrations/supabase/client";
import { UserProfile, UserRole } from "@/types";
import { EmployeeStatus, ResidencyType, WorkerType } from '@/contexts/employees/EmployeesContext';
import { User as SupabaseUser } from "@supabase/supabase-js";
import { toast } from "sonner";

export const useProfileFetching = (logout: () => Promise<void>) => {
  const fetchUserProfile = async (supabaseUser: SupabaseUser) => {
    try {
      // Use the get_profile_by_id RPC function to avoid RLS recursion
      const { data: initialRpcData, error } = await supabase.rpc('get_profile_by_id', {
        user_id: supabaseUser.id
      });
      let rpcData = initialRpcData;
      
      if (error || !rpcData || rpcData.length === 0) {
        // For newly invited users, try calling ensure-profile to create the profile
        console.log('Profile not found, attempting to create it via ensure-profile...');
        
        try {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.access_token) {
            // Try to get the Supabase URL for the edge function
            const supabaseUrl = (globalThis as any).import?.meta?.env?.VITE_SUPABASE_URL;
            const projectId = supabaseUrl?.match(/https:\/\/([^.]+)\.supabase\.co/)?.[1];
            
            if (projectId) {
              const functionUrl = `https://${projectId}.functions.supabase.co/ensure-profile`;
              
              const response = await fetch(functionUrl, {
                method: 'POST',
                headers: {
                  'Authorization': `Bearer ${session.access_token}`,
                  'Content-Type': 'application/json'
                }
              });
              
              if (response.ok) {
                console.log('Profile created successfully, retrying fetch...');
                // Small delay to ensure profile is created
                await new Promise(resolve => setTimeout(resolve, 500));
                
                // Retry the profile fetch
                const { data: retryRpcData, error: retryError } = await supabase.rpc('get_profile_by_id', {
                  user_id: supabaseUser.id
                });
                
                if (!retryError && retryRpcData && retryRpcData.length > 0) {
                  // Continue with profile processing below
                  rpcData = retryRpcData;
                  console.log('Profile fetch successful after creation');
                } else {
                  console.error('Profile creation succeeded but fetch still failed');
                  toast.error('Profile setup incomplete. Please refresh the page or contact support.');
                  return null; // Don't logout, just return null to allow retry
                }
              } else {
                const errorText = await response.text();
                console.error('Profile creation failed:', errorText);
                toast.error('Profile setup failed. Please refresh the page or contact support.');
                return null; // Don't logout, just return null to allow retry
              }
            } else {
              console.error('Could not determine Supabase project ID');
              toast.error('Configuration error. Please contact support.');
              await logout();
              return null;
            }
          } else {
            console.error('No valid session found');
            toast.error('Authentication session not found. Please log in again.');
        await logout();
        return null;
          }
        } catch (error) {
          console.error('Error creating profile:', error);
          // For invited users who might have temporary network issues, don't logout immediately
          toast.error('Profile setup failed. Please refresh the page and try again.');
          return null; // Don't logout, allow retry
        }
      }
      
      
      // Since we have the profile basics from the RPC, now get company information
      const userRole = (rpcData[0].role as UserRole) || 'employee';
      let companyId = null;
      let companyName = null;
      
      try {
        // Use the get_user_company_id function to get company ID
        const { data: companyIdData } = await supabase.rpc('get_user_company_id', {
          user_id: supabaseUser.id
        });
        
        if (companyIdData) {
          companyId = companyIdData;
          
          // If we got a company ID, fetch the company name
          if (companyId) {
            const { data: companyData } = await supabase
              .from('companies')
              .select('name')
              .eq('id', companyId)
              .single();
              
            if (companyData) {
              companyName = companyData.name;
            }
          }
        }
      } catch {
        // Error handled silently
      }
      
      // Now fetch additional profile data - this works because we have our own profile in RLS
      const { data: profileDetails, error: profileDetailsError } = await supabase
        .from('profiles')
        .select('first_name, last_name, department, position, shift, avatar, is_active, created_at, updated_at, worker_type')
        .eq('id', supabaseUser.id)
        .single();
        
      // Create the profile with core data plus any additional details
      const userProfile: UserProfile = {
        id: rpcData[0].id,
        email: rpcData[0].email,
        name: rpcData[0].email.split('@')[0], // Default fallback
        firstName: '',
        lastName: '',
        role: userRole,
        department: '',
        position: '',
        shift: '',
        avatar: '',
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        workerType: WorkerType.FULL_TIME,
        companyId: companyId,
        companyName: companyName,
        status: EmployeeStatus.ACTIVE,
        residency: ResidencyType.RESIDENT,
      };
      
      // Update with profile details if available
      if (!profileDetailsError && profileDetails) {
        userProfile.firstName = profileDetails.first_name || '';
        userProfile.lastName = profileDetails.last_name || '';
        userProfile.name = `${profileDetails.first_name || ''} ${profileDetails.last_name || ''}`.trim() || userProfile.name;
        // Handle department as string
        userProfile.department = profileDetails.department || '';
        userProfile.position = profileDetails.position || '';
        userProfile.shift = profileDetails.shift || '';
        userProfile.avatar = profileDetails.avatar || '';
        userProfile.isActive = profileDetails.is_active !== false;
        userProfile.createdAt = profileDetails.created_at || userProfile.createdAt;
        userProfile.updatedAt = profileDetails.updated_at || userProfile.updatedAt;
        userProfile.workerType = profileDetails.worker_type || userProfile.workerType;
      }
      
      return userProfile;
    } catch {
      toast.error('An unexpected error occurred. Please try again.');
      await logout();
      return null;
    }
  };
  
  const fetchNotifications = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
        
      if (error) {
        return [];
      }
      
      return data || [];
    } catch {
      return [];
    }
  };

  return { fetchUserProfile, fetchNotifications };
};

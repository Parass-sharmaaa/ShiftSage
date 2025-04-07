
import { useAuth } from "@/contexts/auth"
import { useOvertime } from "@/contexts/overtime"
import { useState } from "react"
import { toast } from "sonner"

/**
 * Hook to fetch and prepare user-specific dashboard data
 * @returns User dashboard data and state
 */
export const useUserDashboardData = () => {
  const { user } = useAuth()
  const { 
    getUserRequests,
    getPendingRequests,
    getDepartmentRequests,
    getDashboardStats,
    loading,
    error
  } = useOvertime()
  
  if (!user) {
    return { 
      user: null,
      loading, 
      error,
      userRequests: [],
      pendingRequests: [],
      departmentRequests: [],
      recentRequests: [],
      stats: {
        totalRequests: 0,
        pendingRequests: 0,
        approvedRequests: 0,
        rejectedRequests: 0,
        totalHours: 0,
        approvedHours: 0
      }
    }
  }
  
  // Get user requests
  const userRequests = getUserRequests()
  
  // Get pending requests
  const pendingRequests = getPendingRequests()
  
  // Get department requests
  const departmentRequests = getDepartmentRequests()
  
  // Get dashboard stats
  const stats = getDashboardStats()
  
  // Determine which requests to show based on user role
  const recentRequests = (() => {
    try {
      if (user.role === 'plant_manager' || user.role === 'super_admin' || user.role === 'hr') {
        const requests = [...departmentRequests];
        
        // Add safe date sorting with validation
        return requests.sort((a, b) => {
          // Check for valid submittedAt values
          if (!a.submittedAt && !b.submittedAt) return 0;
          if (!a.submittedAt) return 1; // b comes first if a has no date
          if (!b.submittedAt) return -1; // a comes first if b has no date
          
          // Safely handle date parsing
          let dateA, dateB;
          
          try {
            dateA = typeof a.submittedAt === 'string' ? new Date(a.submittedAt) : a.submittedAt;
            if (isNaN(dateA.getTime())) {
              console.error('Invalid date A');
              dateA = new Date(0); // Default to epoch
            }
          } catch (error) {
            console.error('Error parsing date A');
            dateA = new Date(0);
          }
          
          try {
            dateB = typeof b.submittedAt === 'string' ? new Date(b.submittedAt) : b.submittedAt;
            if (isNaN(dateB.getTime())) {
              console.error('Invalid date B');
              dateB = new Date(0);
            }
          } catch (error) {
            console.error('Error parsing date B');
            dateB = new Date(0);
          }
          
          return dateB.getTime() - dateA.getTime();
        });
      }
      return userRequests;
    } catch (error) {
      console.error("Error calculating recent requests");
      return [];
    }
  })();
  
  return {
    user,
    loading,
    error,
    userRequests,
    pendingRequests,
    departmentRequests,
    recentRequests,
    stats
  }
}

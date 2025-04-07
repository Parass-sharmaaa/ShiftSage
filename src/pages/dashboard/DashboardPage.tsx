
import { useAuth } from "@/contexts/auth"
import { useDashboardData } from "@/hooks/useDashboardData"
import DashboardHeader from "@/components/dashboard/sections/DashboardHeader"
import DashboardOverview from "@/components/dashboard/sections/DashboardOverview"
import ManagerView from "@/components/dashboard/sections/ManagerView"
import { userProfileToUser } from "@/utils/typeAdapters"
import { AppOwnerDashboard, LoadingDashboard } from "./RoleSpecificDashboard"

const DashboardPage = () => {
  const { user } = useAuth()
  const { 
    loading,
    stats,
    departmentData,
    trendData,
    pendingRequests,
    userRequests,
    recentRequests,
    error,
    refreshing,
    handleRefresh
  } = useDashboardData()

  // Handle user not being loaded yet
  if (!user) {
    return null; // Return null instead of redirecting to avoid loops
  }

  const adaptedUser = userProfileToUser(user)

  // Render app owner dashboard for app_owner role
  if (user.role === 'app_owner') {
    return (
      <div className="space-y-6">
        {/* Header */}
        <DashboardHeader 
          user={adaptedUser} 
          error={error} 
          refreshing={refreshing} 
          onRefresh={handleRefresh} 
        />

        {/* App Owner specific dashboard */}
        <AppOwnerDashboard />
      </div>
    )
  }

  // Render loading state
  if (loading) {
    return (
      <div className="space-y-6">
        <DashboardHeader 
          user={adaptedUser} 
          error={error} 
          refreshing={refreshing} 
          onRefresh={handleRefresh} 
        />
        <LoadingDashboard />
      </div>
    )
  }

  // Render role-specific dashboard content
  return (
    <div className="space-y-6">
      {/* Header */}
      <DashboardHeader 
        user={adaptedUser} 
        error={error} 
        refreshing={refreshing} 
        onRefresh={handleRefresh} 
      />

      {/* Role-specific Dashboard Content */}
      {user.role === 'super_admin' || user.role === 'plant_manager' ? (
        <ManagerView 
          loading={loading}
          pendingRequests={pendingRequests}
          trendData={trendData}
        />
      ) : (
        <DashboardOverview
          user={adaptedUser}
          loading={loading}
          stats={stats}
          departmentData={departmentData}
          trendData={trendData}
          pendingRequests={pendingRequests}
          userRequests={userRequests}
          recentRequests={recentRequests}
        />
      )}
    </div>
  )
}

export default DashboardPage

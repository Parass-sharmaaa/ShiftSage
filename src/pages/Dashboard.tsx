
import { useAuth } from "@/contexts/auth";
import { useDashboardData } from "@/hooks/useDashboardData";
import DashboardHeader from "@/components/dashboard/sections/DashboardHeader";
import DashboardOverview from "@/components/dashboard/sections/DashboardOverview";
import ManagerView from "@/components/dashboard/sections/ManagerView"; 
import { Link, Navigate } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building, Crown, UserCog, SettingsIcon } from "lucide-react";
import { userProfileToUser } from "@/utils/typeAdapters";

const Dashboard = () => {
  const { user } = useAuth();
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
  } = useDashboardData();

  console.log("Dashboard rendering with user:", user);

  // Handle user not being loaded yet
  if (!user) {
    console.log("Dashboard data: No user found");
    return null; // Return null instead of redirecting to avoid loops
  }

  const adaptedUser = userProfileToUser(user);

  return (
    <div className="space-y-6">
      {/* Header */}
      <DashboardHeader 
        user={adaptedUser} 
        error={error} 
        refreshing={refreshing} 
        onRefresh={handleRefresh} 
      />

      {/* Main dashboard content based on user role */}
      {user.role === 'app_owner' ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Companies
                </CardTitle>
                <Building className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">1</div>
                <p className="text-xs text-muted-foreground">
                  Total companies configured
                </p>
              </CardContent>
              <CardFooter>
                <Button variant="outline" size="sm" className="w-full" asChild>
                  <Link to="/companies">Manage Companies</Link>
                </Button>
              </CardFooter>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Users
                </CardTitle>
                <UserCog className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">10</div>
                <p className="text-xs text-muted-foreground">
                  Active users in the platform
                </p>
              </CardContent>
              <CardFooter>
                <Button variant="outline" size="sm" className="w-full" asChild>
                  <Link to="/configure">Configure Users</Link>
                </Button>
              </CardFooter>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  User Impersonation
                </CardTitle>
                <Crown className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">Available</div>
                <p className="text-xs text-muted-foreground">
                  Test the application as different users
                </p>
              </CardContent>
              <CardFooter>
                <Button variant="outline" size="sm" className="w-full" asChild>
                  <Link to="/impersonate">Impersonate Users</Link>
                </Button>
              </CardFooter>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>App Owner Dashboard</CardTitle>
              <CardDescription>
                Welcome to the ShiftSage administration area. As an App Owner, you have access to company configuration, 
                user management, and system settings.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Link to="/companies" className="block">
                    <Card className="hover:bg-accent transition-colors">
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <Building className="mr-2 h-5 w-5" />
                          Companies
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p>Create and manage companies using ShiftSage</p>
                      </CardContent>
                    </Card>
                  </Link>

                  <Link to="/configure" className="block">
                    <Card className="hover:bg-accent transition-colors">
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <UserCog className="mr-2 h-5 w-5" />
                          Configure Users
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p>Configure users and roles for ShiftSage companies</p>
                      </CardContent>
                    </Card>
                  </Link>

                  <Link to="/impersonate" className="block">
                    <Card className="hover:bg-accent transition-colors">
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <Crown className="mr-2 h-5 w-5" />
                          Impersonate Users
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p>Test the application by impersonating different user roles</p>
                      </CardContent>
                    </Card>
                  </Link>

                  <Link to="/settings" className="block">
                    <Card className="hover:bg-accent transition-colors">
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <SettingsIcon className="mr-2 h-5 w-5" />
                          Settings
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p>Configure global ShiftSage settings</p>
                      </CardContent>
                    </Card>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      ) : (
        <>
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
        </>
      )}
    </div>
  );
};

export default Dashboard;


import { User } from "@/types"
import { Link } from "react-router-dom"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Building, Crown, UserCog, SettingsIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

interface RoleSpecificDashboardProps {
  user: User
}

export const AppOwnerDashboard = () => {
  return (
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
  )
}

export const LoadingDashboard = () => {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
    </div>
  )
}


import { useState } from "react"
import { cn } from "@/lib/utils"
import { useAuth } from "@/contexts/auth"
import { NavLink, useLocation } from "react-router-dom"
import { 
  HomeIcon, 
  ClockIcon, 
  CheckSquareIcon, 
  PieChartIcon, 
  UsersIcon, 
  SettingsIcon,
  BuildingIcon,
  CalendarIcon,
  PanelLeftCloseIcon,
  PanelLeftIcon,
  FileTextIcon,
  ListChecks,
  ShieldCheck,
  Crown,
  Building,
  UserCog
} from "lucide-react"
import { Button } from "@/components/ui/button"

interface SidebarProps extends React.HTMLAttributes<HTMLDivElement> {}

export function Sidebar({ className }: SidebarProps) {
  const { user } = useAuth()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)

  if (!user) return null

  const toggleSidebar = () => {
    setCollapsed(!collapsed)
  }

  const isActive = (path: string) => {
    return location.pathname === path
  }

  const linkClass = (path: string) => {
    return cn(
      "flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md transition-colors hover:bg-accent hover:text-accent-foreground",
      isActive(path) ? "nav-link-active" : "nav-link-inactive",
      collapsed && "justify-center p-2"
    )
  }

  // Common links for all users
  const commonLinks = [
    { path: "/", icon: <HomeIcon className="h-4 w-4" />, label: "Home" }
  ]
  
  // Department Head specific links 
  const departmentHeadLinks = [
    { path: "/submit-request", icon: <CheckSquareIcon className="h-4 w-4" />, label: "Submit Overtime" },
    { path: "/department", icon: <BuildingIcon className="h-4 w-4" />, label: "Department View" },
    { path: "/schedule", icon: <CalendarIcon className="h-4 w-4" />, label: "Department Schedule" },
  ]

  // Plant Manager links
  const plantManagerLinks = [
    { path: "/pending-requests", icon: <CheckSquareIcon className="h-4 w-4" />, label: "Pending Requests" },
    { path: "/department", icon: <BuildingIcon className="h-4 w-4" />, label: "Department Analytics" },
  ]
  
  // HR links
  const hrLinks = [
    { path: "/employees", icon: <UsersIcon className="h-4 w-4" />, label: "Employee Management" },
    { path: "/users", icon: <UsersIcon className="h-4 w-4" />, label: "User Management" },
    { path: "/analytics", icon: <PieChartIcon className="h-4 w-4" />, label: "Analytics" },
    { path: "/reports", icon: <FileTextIcon className="h-4 w-4" />, label: "Reports" },
    { path: "/settings", icon: <SettingsIcon className="h-4 w-4" />, label: "Company Settings" },
  ]

  // Super Admin links
  const superAdminLinks = [
    { path: "/pending-requests", icon: <ShieldCheck className="h-4 w-4" />, label: "Approvals" },
    { path: "/employees", icon: <UsersIcon className="h-4 w-4" />, label: "Employee Management" },
    { path: "/users", icon: <UsersIcon className="h-4 w-4" />, label: "User Management" },
    { path: "/analytics", icon: <PieChartIcon className="h-4 w-4" />, label: "Analytics" },
    { path: "/settings", icon: <SettingsIcon className="h-4 w-4" />, label: "Settings" },
  ]
  
  // App Owner links
  const appOwnerLinks = [
    { path: "/companies", icon: <Building className="h-4 w-4" />, label: "Companies" },
    { path: "/configure", icon: <UserCog className="h-4 w-4" />, label: "Configure Users" },
    { path: "/impersonate", icon: <Crown className="h-4 w-4" />, label: "Impersonate Users" },
    { path: "/settings", icon: <SettingsIcon className="h-4 w-4" />, label: "Settings" },
  ]

  return (
    <aside className={cn(
      "py-6 h-full flex flex-col bg-white border-r transition-all duration-300", 
      collapsed ? "w-16" : "w-64",
      className
    )}>
      <div className="space-y-4">
        <div className={cn("px-4 py-2", collapsed && "px-2")}>
          {!collapsed ? (
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-semibold tracking-tight">
                Main Menu
              </h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleSidebar}
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              >
                <PanelLeftCloseIcon className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <div className="flex justify-center mb-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleSidebar}
                aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              >
                <PanelLeftIcon className="h-4 w-4" />
              </Button>
            </div>
          )}
          <div className="space-y-1">
            {/* Common links for all users */}
            {commonLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={linkClass(link.path)}
                title={collapsed ? link.label : undefined}
              >
                {link.icon}
                {!collapsed && <span>{link.label}</span>}
              </NavLink>
            ))}
            
            {/* Department Head specific links */}
            {user.role === 'department_head' && 
              departmentHeadLinks.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  className={linkClass(link.path)}
                  title={collapsed ? link.label : undefined}
                >
                  {link.icon}
                  {!collapsed && <span>{link.label}</span>}
                </NavLink>
              ))}
          </div>
        </div>

        {/* Plant Manager menu section */}
        {user.role === 'plant_manager' && (
          <div className={cn("px-4 py-2", collapsed && "px-2")}>
            {!collapsed && (
              <h2 className="mb-2 px-2 text-lg font-semibold tracking-tight">
                Management
              </h2>
            )}
            <div className="space-y-1">
              {plantManagerLinks.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  className={linkClass(link.path)}
                  title={collapsed ? link.label : undefined}
                >
                  {link.icon}
                  {!collapsed && <span>{link.label}</span>}
                </NavLink>
              ))}
            </div>
          </div>
        )}

        {/* HR menu section */}
        {user.role === 'hr' && (
          <div className={cn("px-4 py-2", collapsed && "px-2")}>
            {!collapsed && (
              <h2 className="mb-2 px-2 text-lg font-semibold tracking-tight">
                HR Tools
              </h2>
            )}
            <div className="space-y-1">
              {hrLinks.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  className={linkClass(link.path)}
                  title={collapsed ? link.label : undefined}
                >
                  {link.icon}
                  {!collapsed && <span>{link.label}</span>}
                </NavLink>
              ))}
            </div>
          </div>
        )}

        {/* Super Admin menu section */}
        {user.role === 'super_admin' && (
          <div className={cn("px-4 py-2", collapsed && "px-2")}>
            {!collapsed && (
              <h2 className="mb-2 px-2 text-lg font-semibold tracking-tight">
                Administration
              </h2>
            )}
            <div className="space-y-1">
              {superAdminLinks.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  className={linkClass(link.path)}
                  title={collapsed ? link.label : undefined}
                >
                  {link.icon}
                  {!collapsed && <span>{link.label}</span>}
                </NavLink>
              ))}
            </div>
          </div>
        )}
        
        {/* App Owner menu section */}
        {user.role === 'app_owner' && (
          <div className={cn("px-4 py-2", collapsed && "px-2")}>
            {!collapsed && (
              <h2 className="mb-2 px-2 text-lg font-semibold tracking-tight">
                App Owner
              </h2>
            )}
            <div className="space-y-1">
              {appOwnerLinks.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  className={linkClass(link.path)}
                  title={collapsed ? link.label : undefined}
                >
                  {link.icon}
                  {!collapsed && <span>{link.label}</span>}
                </NavLink>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}

export default Sidebar

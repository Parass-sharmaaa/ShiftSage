
import { useState } from "react"
import { cn } from "@/lib/utils"
import { useAuth } from "@/contexts/AuthContext"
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
  UserRoundIcon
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
      "nav-link", 
      isActive(path) ? "nav-link-active" : "nav-link-inactive",
      collapsed && "justify-center p-2"
    )
  }

  const employeeLinks = [
    { path: "/", icon: <HomeIcon className="h-4 w-4" />, label: "Dashboard" },
    { path: "/my-requests", icon: <ClockIcon className="h-4 w-4" />, label: "My Requests" },
    { path: "/submit-request", icon: <CheckSquareIcon className="h-4 w-4" />, label: "Submit Request" },
    { path: "/schedule", icon: <CalendarIcon className="h-4 w-4" />, label: "My Schedule" },
  ]

  const managerLinks = [
    { path: "/pending-requests", icon: <CheckSquareIcon className="h-4 w-4" />, label: "Pending Requests" },
    { path: "/department", icon: <BuildingIcon className="h-4 w-4" />, label: "Department Analytics" },
  ]

  const seniorLinks = [
    { path: "/analytics", icon: <PieChartIcon className="h-4 w-4" />, label: "Analytics" },
  ]

  const adminLinks = [
    { path: "/users", icon: <UsersIcon className="h-4 w-4" />, label: "User Management" },
    { path: "/employees", icon: <UserRoundIcon className="h-4 w-4" />, label: "Employee Management" },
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
            {employeeLinks.map((link) => (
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

        {(user.role === 'manager' || user.role === 'senior_management' || user.role === 'administrator') && (
          <div className={cn("px-4 py-2", collapsed && "px-2")}>
            {!collapsed && (
              <h2 className="mb-2 px-2 text-lg font-semibold tracking-tight">
                Management
              </h2>
            )}
            <div className="space-y-1">
              {managerLinks.map((link) => (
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

        {(user.role === 'senior_management' || user.role === 'administrator') && (
          <div className={cn("px-4 py-2", collapsed && "px-2")}>
            {!collapsed && (
              <h2 className="mb-2 px-2 text-lg font-semibold tracking-tight">
                Reports
              </h2>
            )}
            <div className="space-y-1">
              {seniorLinks.map((link) => (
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

        {user.role === 'administrator' && (
          <div className={cn("px-4 py-2", collapsed && "px-2")}>
            {!collapsed && (
              <h2 className="mb-2 px-2 text-lg font-semibold tracking-tight">
                Administration
              </h2>
            )}
            <div className="space-y-1">
              {adminLinks.map((link) => (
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

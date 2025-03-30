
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
  CalendarIcon
} from "lucide-react"

interface SidebarProps extends React.HTMLAttributes<HTMLDivElement> {}

export function Sidebar({ className }: SidebarProps) {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) return null

  const isActive = (path: string) => {
    return location.pathname === path
  }

  const linkClass = (path: string) => {
    return cn("nav-link", isActive(path) ? "nav-link-active" : "nav-link-inactive")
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
    { path: "/settings", icon: <SettingsIcon className="h-4 w-4" />, label: "Settings" },
  ]

  return (
    <aside className={cn("pb-12 w-64 bg-white border-r", className)}>
      <div className="space-y-4 py-4">
        <div className="px-4 py-2">
          <h2 className="mb-2 px-2 text-lg font-semibold tracking-tight">
            Main Menu
          </h2>
          <div className="space-y-1">
            {employeeLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={linkClass(link.path)}
              >
                {link.icon}
                {link.label}
              </NavLink>
            ))}
          </div>
        </div>

        {(user.role === 'manager' || user.role === 'senior_management' || user.role === 'administrator') && (
          <div className="px-4 py-2">
            <h2 className="mb-2 px-2 text-lg font-semibold tracking-tight">
              Management
            </h2>
            <div className="space-y-1">
              {managerLinks.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  className={linkClass(link.path)}
                >
                  {link.icon}
                  {link.label}
                </NavLink>
              ))}
            </div>
          </div>
        )}

        {(user.role === 'senior_management' || user.role === 'administrator') && (
          <div className="px-4 py-2">
            <h2 className="mb-2 px-2 text-lg font-semibold tracking-tight">
              Reports
            </h2>
            <div className="space-y-1">
              {seniorLinks.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  className={linkClass(link.path)}
                >
                  {link.icon}
                  {link.label}
                </NavLink>
              ))}
            </div>
          </div>
        )}

        {user.role === 'administrator' && (
          <div className="px-4 py-2">
            <h2 className="mb-2 px-2 text-lg font-semibold tracking-tight">
              Administration
            </h2>
            <div className="space-y-1">
              {adminLinks.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  className={linkClass(link.path)}
                >
                  {link.icon}
                  {link.label}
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

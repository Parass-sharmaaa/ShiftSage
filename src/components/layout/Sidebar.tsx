import { useState } from "react"
import { cn } from "@/lib/utils"
import { useAuth } from "@/contexts/auth"
import { NavLink, useLocation } from "react-router-dom"
import { 
  HomeIcon, 
  CheckSquareIcon, 
  PieChartIcon, 
  UsersIcon, 
  SettingsIcon,
  PanelLeftIcon,
  FileTextIcon,
  ShieldCheck,
  Crown,
  Building,
  ChevronRight
} from "lucide-react"
import { Button } from "@/components/ui/button"
import ShiftSageLogo from "@/images/Shift-Sage.png"
import { motion } from "framer-motion"

export function Sidebar({ className }: React.HTMLAttributes<HTMLDivElement>) {
  const { user } = useAuth()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)
  const [hoveredItem, setHoveredItem] = useState<string | null>(null)

  if (!user) return null

  const toggleSidebar = () => {
    setCollapsed(!collapsed)
  }

  const isActive = (path: string) => {
    return location.pathname === path
  }

  const linkClass = (path: string) => {
    const isItemActive = isActive(path);
    const isItemHovered = hoveredItem === path;
    
    return cn(
      "flex items-center gap-3 px-4 py-2.5 text-sm font-medium rounded-md transition-all duration-200",
      isItemActive 
        ? "bg-primary/10 text-primary shadow-sm" 
        : "text-muted-foreground hover:text-foreground",
      (isItemHovered && !isItemActive) && "bg-accent",
      collapsed && "justify-center px-2"
    )
  }

  // Common links for all users
  const commonLinks = [
    { path: "/", icon: <HomeIcon className="h-4 w-4" />, label: "Home" },
    { path: "/audit", icon: <PieChartIcon className="h-4 w-4" />, label: "Audit" }
  ]
  
  // Department Head specific links
  const departmentHeadLinks = [
    // Department page has been removed as requested
  ]

  // Plant Manager links
  const plantManagerLinks = [
    { path: "/pending-requests", icon: <CheckSquareIcon className="h-4 w-4" />, label: "Pending Requests" }
    // Department page has been removed as requested
  ]
  
  // HR links
  const hrLinks = [
    { path: "/pending-requests", icon: <CheckSquareIcon className="h-4 w-4" />, label: "Pending Requests" },
    { path: "/employees", icon: <UsersIcon className="h-4 w-4" />, label: "Employee Management" },
    { path: "/reports", icon: <FileTextIcon className="h-4 w-4" />, label: "Reports" },
    { path: "/settings", icon: <SettingsIcon className="h-4 w-4" />, label: "Company Settings" },
  ]

  // Super Admin links
  const superAdminLinks = [
    { path: "/pending-requests", icon: <ShieldCheck className="h-4 w-4" />, label: "Approvals" },
    { path: "/employees", icon: <UsersIcon className="h-4 w-4" />, label: "Employee Management" },
    { path: "/users", icon: <ShieldCheck className="h-4 w-4" />, label: "User Management" },
    { path: "/settings", icon: <SettingsIcon className="h-4 w-4" />, label: "Settings" },
  ]
  
  // App Owner links - Removed Configure Users
  const appOwnerLinks = [
    { path: "/companies", icon: <Building className="h-4 w-4" />, label: "Companies" },
    { path: "/impersonate", icon: <Crown className="h-4 w-4" />, label: "Impersonate Users" },
    { path: "/settings", icon: <SettingsIcon className="h-4 w-4" />, label: "Settings" },
  ]

  const sidebarVariants = {
    expanded: { width: 256 },
    collapsed: { width: 64 }
  };

  const logoContainerVariants = {
    expanded: { justifyContent: "flex-start" },
    collapsed: { justifyContent: "center" }
  };

  const logoTextVariants = {
    expanded: { opacity: 1, display: "block" },
    collapsed: { opacity: 0, display: "none", transition: { duration: 0.1 } }
  };

  const iconMotionProps = {
    initial: { scale: 1 },
    whileHover: { scale: 1.15 },
    transition: { 
      type: "spring" as const, 
      stiffness: 400, 
      damping: 10 
    }
  };

  return (
    <motion.aside
      className={cn(
        "py-0 h-full flex flex-col bg-background/80 border-r backdrop-blur-sm transition-all",
        className
      )}
      variants={sidebarVariants}
      initial={collapsed ? "collapsed" : "expanded"}
      animate={collapsed ? "collapsed" : "expanded"}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      <div className="h-16 flex items-center border-b px-4">
        <motion.div 
          className="flex items-center w-full"
          variants={logoContainerVariants}
          animate={collapsed ? "collapsed" : "expanded"}
        >
          <NavLink to="/" className="flex items-center focus:outline-none" aria-label="Go to home page">
            <motion.img 
              src={ShiftSageLogo} 
              alt="ShiftSage Logo" 
              className={`transition-all ${collapsed ? "h-9 w-9" : "h-10 w-10 mr-3"}`}
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 400, damping: 10 }}
            />
            <motion.span 
              className="font-bold text-xl tracking-tight"
              variants={logoTextVariants}
              animate={collapsed ? "collapsed" : "expanded"}
            >
              ShiftSage
            </motion.span>
          </NavLink>
        </motion.div>
      </div>
      <div className="flex-1 overflow-y-auto py-4 scrollbar-thin">
        <div className="space-y-6">
          <div className={cn("px-3 py-2", collapsed && "px-2")}>
            <div className="flex items-center justify-between mb-4 px-1">
              {!collapsed && (
                <h2 className="text-xs uppercase font-semibold tracking-wider text-muted-foreground pl-2">
                  Main Menu
                </h2>
              )}
              <motion.div {...iconMotionProps}>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleSidebar}
                  className="h-8 w-8 p-0 rounded-full"
                  aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                >
                  <PanelLeftIcon className={`h-4 w-4 transition-transform duration-200 ${collapsed ? "rotate-180" : ""}`} />
                </Button>
              </motion.div>
            </div>
            <div className="space-y-1 px-1">
              {/* Common links for all users */}
              {commonLinks.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  className={linkClass(link.path)}
                  title={collapsed ? link.label : undefined}
                  onMouseEnter={() => setHoveredItem(link.path)}
                  onMouseLeave={() => setHoveredItem(null)}
                >
                  <motion.div {...iconMotionProps}>
                    {link.icon}
                  </motion.div>
                  {!collapsed && (
                    <span>{link.label}</span>
                  )}
                  {!collapsed && isActive(link.path) && (
                    <motion.div 
                      className="ml-auto"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </motion.div>
                  )}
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
                    onMouseEnter={() => setHoveredItem(link.path)}
                    onMouseLeave={() => setHoveredItem(null)}
                  >
                    <motion.div {...iconMotionProps}>
                      {link.icon}
                    </motion.div>
                    {!collapsed && <span>{link.label}</span>}
                    {!collapsed && isActive(link.path) && <ChevronRight className="ml-auto h-4 w-4" />}
                  </NavLink>
                ))}
            </div>
          </div>

          {/* Plant Manager menu section */}
          {user.role === 'plant_manager' && (
            <div className={cn("px-3 py-2", collapsed && "px-2")}>
              {!collapsed && (
                <h2 className="mb-2 px-3 text-xs uppercase font-semibold tracking-wider text-muted-foreground">
                  Management
                </h2>
              )}
              <div className="space-y-1 px-1">
                {plantManagerLinks.map((link) => (
                  <NavLink
                    key={link.path}
                    to={link.path}
                    className={linkClass(link.path)}
                    title={collapsed ? link.label : undefined}
                    onMouseEnter={() => setHoveredItem(link.path)}
                    onMouseLeave={() => setHoveredItem(null)}
                  >
                    <motion.div {...iconMotionProps}>
                      {link.icon}
                    </motion.div>
                    {!collapsed && <span>{link.label}</span>}
                    {!collapsed && isActive(link.path) && <ChevronRight className="ml-auto h-4 w-4" />}
                  </NavLink>
                ))}
              </div>
            </div>
          )}

          {/* HR menu section */}
          {user.role === 'hr' && (
            <div className={cn("px-3 py-2", collapsed && "px-2")}>
              {!collapsed && (
                <h2 className="mb-2 px-3 text-xs uppercase font-semibold tracking-wider text-muted-foreground">
                  HR Tools
                </h2>
              )}
              <div className="space-y-1 px-1">
                {hrLinks.map((link) => (
                  <NavLink
                    key={link.path}
                    to={link.path}
                    className={linkClass(link.path)}
                    title={collapsed ? link.label : undefined}
                    onMouseEnter={() => setHoveredItem(link.path)}
                    onMouseLeave={() => setHoveredItem(null)}
                  >
                    <motion.div {...iconMotionProps}>
                      {link.icon}
                    </motion.div>
                    {!collapsed && <span>{link.label}</span>}
                    {!collapsed && isActive(link.path) && <ChevronRight className="ml-auto h-4 w-4" />}
                  </NavLink>
                ))}
              </div>
            </div>
          )}

          {/* Super Admin menu section */}
          {user.role === 'super_admin' && (
            <div className={cn("px-3 py-2", collapsed && "px-2")}>
              {!collapsed && (
                <h2 className="mb-2 px-3 text-xs uppercase font-semibold tracking-wider text-muted-foreground">
                  Administration
                </h2>
              )}
              <div className="space-y-1 px-1">
                {superAdminLinks.map((link) => (
                  <NavLink
                    key={link.path}
                    to={link.path}
                    className={linkClass(link.path)}
                    title={collapsed ? link.label : undefined}
                    onMouseEnter={() => setHoveredItem(link.path)}
                    onMouseLeave={() => setHoveredItem(null)}
                  >
                    <motion.div {...iconMotionProps}>
                      {link.icon}
                    </motion.div>
                    {!collapsed && <span>{link.label}</span>}
                    {!collapsed && isActive(link.path) && <ChevronRight className="ml-auto h-4 w-4" />}
                  </NavLink>
                ))}
              </div>
            </div>
          )}
          
          {/* App Owner menu section */}
          {user.role === 'app_owner' && (
            <div className={cn("px-3 py-2", collapsed && "px-2")}>
              {!collapsed && (
                <h2 className="mb-2 px-3 text-xs uppercase font-semibold tracking-wider text-muted-foreground">
                  App Owner
                </h2>
              )}
              <div className="space-y-1 px-1">
                {appOwnerLinks.map((link) => (
                  <NavLink
                    key={link.path}
                    to={link.path}
                    className={linkClass(link.path)}
                    title={collapsed ? link.label : undefined}
                    onMouseEnter={() => setHoveredItem(link.path)}
                    onMouseLeave={() => setHoveredItem(null)}
                  >
                    <motion.div {...iconMotionProps}>
                      {link.icon}
                    </motion.div>
                    {!collapsed && <span>{link.label}</span>}
                    {!collapsed && isActive(link.path) && <ChevronRight className="ml-auto h-4 w-4" />}
                  </NavLink>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.aside>
  )
}

export default Sidebar

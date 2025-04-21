import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/auth";
import { 
  ClockIcon, 
  LayoutDashboardIcon, 
  SettingsIcon, 
  UsersIcon,
  CalendarIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { UserDropdown } from "./UserDropdown";
import { NotificationsDropdown } from "./NotificationsDropdown";
import { ThemeToggle } from "./ThemeToggle";
import { RoleSwitch } from "@/components/auth/RoleSwitch";

export function TopNavbar() {
  const { user } = useAuth();
  const location = useLocation();
  
  if (!user) return null;

  const isActive = (path: string) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  const navItems = [
    { 
      label: "Dashboard", 
      icon: <LayoutDashboardIcon className="h-5 w-5" />, 
      href: "/",
      roles: ['department_head', 'plant_manager', 'hr', 'super_admin'] 
    },
    { 
      label: "Overtime", 
      icon: <ClockIcon className="h-5 w-5" />, 
      href: "/overtime",
      roles: ['department_head', 'plant_manager', 'super_admin']
    },
    { 
      label: "Employees", 
      icon: <UsersIcon className="h-5 w-5" />, 
      href: "/employees",
      roles: ['hr', 'super_admin'] 
    },
    { 
      label: "Schedule", 
      icon: <CalendarIcon className="h-5 w-5" />, 
      href: "/schedule",
      roles: ['department_head', 'plant_manager', 'hr', 'super_admin'] 
    },
    { 
      label: "Settings", 
      icon: <SettingsIcon className="h-5 w-5" />, 
      href: "/settings",
      roles: ['hr', 'super_admin'] 
    },
  ];

  // Filter nav items based on user role, and remove Overtime for super_admin
  const filteredNavItems = navItems.filter(item => {
    if (user.role === 'super_admin' && item.label === 'Overtime') return false;
    return item.roles.includes(user.role);
  });

  return (
    <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 items-center px-4 md:px-6">
        <Link to="/" className="flex items-center gap-2 mr-8">
          <ClockIcon className="h-6 w-6 text-shiftsage-blue" />
          <h1 className="font-bold text-xl text-shiftsage-blue">ShiftSage</h1>
        </Link>

        <nav className="flex flex-1 items-center space-x-1 md:space-x-4">
          {filteredNavItems.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                "flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md transition-colors hover:bg-accent hover:text-accent-foreground",
                isActive(item.href) 
                  ? "bg-accent/80 text-accent-foreground" 
                  : "text-muted-foreground"
              )}
            >
              {item.icon}
              <span className="hidden md:inline">{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="flex items-center space-x-2">
          <RoleSwitch />
          <ThemeToggle />
          <NotificationsDropdown />
          <UserDropdown />
        </div>
      </div>
    </header>
  );
}

export default TopNavbar;

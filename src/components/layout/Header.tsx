import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/auth";
import { useLocation, useNavigate } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Home,
  Settings,
  CreditCard,
  HelpCircle,
  Building2,
  LogOut,
  User as UserIcon,
  Users,
  ListChecks,
  ShieldCheck,
  Crown,
  UserCog,
  FileText,
  LucideIcon
} from "lucide-react";
import { cn } from "@/lib/utils";
import { UserRole } from "@/types";
import RoleSwitch from "@/components/auth/RoleSwitch";

interface NavItemProps {
  icon: LucideIcon;
  label: string;
  href: string;
}

const NavItem = ({ icon: Icon, label, href }: NavItemProps) => {
  const location = useLocation();
  const isActive = location.pathname === href;

  return (
    <Button variant="ghost" className={cn("justify-start", isActive ? "font-semibold" : "")} asChild>
      <a href={href} className="flex items-center gap-2 w-full">
        <Icon className="h-4 w-4" />
        {label}
      </a>
    </Button>
  );
};

export function Header() {
  const { user, logout, isLoadingAuth, switchRole } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleRouteChange = () => {
      setIsMenuOpen(false);
    };

    // Subscribe to route changes
    return () => {
      handleRouteChange();
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  if (isLoadingAuth) {
    return null;
  }

  return (
    <header className="bg-background sticky top-0 z-50 border-b">
      <div className="container flex h-16 items-center justify-between py-4">
        <Button variant="ghost" className="hidden h-10 px-2 lg:flex">
          <Building2 className="mr-2 h-4 w-4" />
          <span className="sr-only">Acme Corp</span>
          <span>Acme Corp</span>
        </Button>
        <div className="flex items-center gap-4 md:gap-6">
          <nav className="hidden lg:flex gap-6">
            <NavItem icon={Home} label="Dashboard" href="/" />
            {user?.role === 'app_owner' && (
              <NavItem icon={Users} label="Users" href="/configure-users" />
            )}
            {user?.role === 'app_owner' && (
              <NavItem icon={FileText} label="Companies" href="/companies" />
            )}
            <NavItem icon={CreditCard} label="Analytics" href="/analytics" />
            <NavItem icon={Settings} label="Settings" href="/settings" />
            <NavItem icon={HelpCircle} label="Help" href="/help" />
          </nav>
          <RoleSwitch />
          <UserDropdown onLogout={handleLogout} />
        </div>
      </div>
    </header>
  );
}

interface UserDropdownProps {
  onLogout: () => void;
}

function UserDropdown({ onLogout }: UserDropdownProps) {
  const { user, switchRole } = useAuth();
  const navigate = useNavigate();

  const handleRoleChange = (role: UserRole) => {
    if (role !== user?.role) {
      switchRole(role as UserRole);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0 data-[state=open]:bg-muted">
          <Avatar className="h-8 w-8">
            <AvatarImage src={user?.avatar} alt={user?.name} />
            <AvatarFallback>{user?.name?.slice(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{user?.name}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => navigate('/')}>
          <Home className="mr-2 h-4 w-4" />
          <span>Dashboard</span>
        </DropdownMenuItem>
        {user?.role === 'app_owner' && (
          <DropdownMenuItem onClick={() => navigate('/configure-users')}>
            <UserIcon className="mr-2 h-4 w-4" />
            <span>Users</span>
          </DropdownMenuItem>
        )}
        {user?.role === 'app_owner' && (
          <DropdownMenuItem onClick={() => navigate('/companies')}>
            <Building2 className="mr-2 h-4 w-4" />
            <span>Companies</span>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={() => navigate('/analytics')}>
          <CreditCard className="mr-2 h-4 w-4" />
          <span>Analytics</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate('/settings')}>
          <Settings className="mr-2 h-4 w-4" />
          <span>Settings</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {user?.role === 'app_owner' && (
          <>
            <DropdownMenuLabel>Switch Role</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => handleRoleChange("department_head" as UserRole)}>
              <Building2 className="mr-2 h-4 w-4" />
              <span>Department Head</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleRoleChange("plant_manager" as UserRole)}>
              <Users className="mr-2 h-4 w-4" />
              <span>Plant Manager</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleRoleChange("hr" as UserRole)}>
              <ListChecks className="mr-2 h-4 w-4" />
              <span>HR</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleRoleChange("super_admin" as UserRole)}>
              <ShieldCheck className="mr-2 h-4 w-4" />
              <span>Super Admin</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleRoleChange("app_owner" as UserRole)}>
              <Crown className="mr-2 h-4 w-4" />
              <span>App Owner</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        )}
        <DropdownMenuItem onClick={onLogout}>
          <LogOut className="mr-2 h-4 w-4" />
          <span>Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

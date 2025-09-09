import { useAuth } from "@/contexts/auth";
import { useLocation, useNavigate } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { UserRole } from "@/types/enums";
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
  FileText,
  LucideIcon,
  BellIcon,
  PlusIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";


interface NavItemProps {
  icon: LucideIcon;
  label: string;
  href: string;
}

const NavItem = ({ icon: Icon, label, href }: NavItemProps) => {
  const location = useLocation();
  const isActive = location.pathname === href;

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      transition={{ duration: 0.15 }}
    >
      <Button 
        variant="ghost" 
        className={cn(
          "justify-start rounded-lg transition-all duration-200", 
          isActive 
            ? "bg-primary text-primary-foreground font-medium" 
            : "hover:bg-primary/10"
        )} 
        asChild
      >
      <a href={href} className="flex items-center gap-2 w-full">
        <Icon className="h-4 w-4" />
        {label}
      </a>
    </Button>
    </motion.div>
  );
};

export function Header() {
  const { user, logout, isLoadingAuth } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  if (isLoadingAuth) {
    return null;
  }

  const isDashboard = location.pathname === "/";

  return (
    <header className="bg-background/80 backdrop-blur-sm sticky top-0 z-50 border-b shadow-sm">
      <div className="container flex h-16 items-center justify-between py-2">
        <div className="flex items-center">
          {isDashboard && (
            <motion.h1 
              className="text-xl font-bold tracking-tight mr-8 hidden md:block"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              Dashboard
            </motion.h1>
          )}
          <Button variant="ghost" className="hidden h-10 px-2 lg:flex items-center">
          <Building2 className="mr-2 h-4 w-4" />
            <span className="font-medium">Acme Corp</span>
        </Button>
        </div>
        <div className="flex items-center gap-2 md:gap-6">
          <nav className="hidden lg:flex gap-2">
            <NavItem icon={Home} label="Dashboard" href="/" />
            {user?.role === UserRole.APP_OWNER && (
              <NavItem icon={Users} label="Users" href="/configure-users" />
            )}
            {user?.role === UserRole.APP_OWNER && (
              <NavItem icon={FileText} label="Companies" href="/companies" />
            )}
            <NavItem icon={CreditCard} label="Analytics" href="/analytics" />
            <NavItem icon={Settings} label="Settings" href="/settings" />
            <NavItem icon={HelpCircle} label="Help" href="/help" />
          </nav>
          
          <div className="flex items-center gap-2">
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button 
                    variant="outline" 
                    size="icon"
                    className="relative rounded-full h-9 w-9 border-primary/20 bg-background shadow-sm hover:bg-primary/5 hover:text-primary"
                  >
                    <BellIcon className="h-4 w-4" />
                    <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground rounded-full w-4 h-4 text-[10px] flex items-center justify-center">
                      3
                    </span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Notifications</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button 
                    variant="default" 
                    size="sm"
                    className="rounded-full shadow-md hover:shadow-lg transition-all"
                    onClick={() => navigate('/new-overtime')}
                  >
                    <PlusIcon className="h-4 w-4 mr-1" />
                    <span className="font-medium">New Overtime</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Create new overtime request</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>

          <UserDropdown onLogout={handleLogout} />
          </div>
        </div>
      </div>
    </header>
  );
}

interface UserDropdownProps {
  onLogout: () => void;
}

function UserDropdown({ onLogout }: UserDropdownProps) {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Generate a dynamic background color based on the user's name
  const generateColor = (name: string) => {
    const colors = [
      "bg-blue-500", "bg-green-500", "bg-yellow-500", 
      "bg-red-500", "bg-purple-500", "bg-pink-500", 
      "bg-indigo-500", "bg-emerald-500", "bg-amber-500"
    ];
    
    let sum = 0;
    for (let i = 0; i < name?.length || 0; i++) {
      sum += name.charCodeAt(i);
    }
    
    return colors[sum % colors.length];
  };

  const userColor = user?.name ? generateColor(user.name) : "bg-primary";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Button 
            variant="ghost" 
            className="h-9 w-9 p-0 rounded-full overflow-hidden border-2 border-muted-foreground/10 shadow-md hover:shadow-lg transition-all"
          >
            <Avatar className="h-full w-full">
              <AvatarImage src={user?.avatar} alt={user?.name || "User"} />
              <AvatarFallback className={cn("text-primary-foreground font-medium", userColor)}>
                {user?.name?.slice(0, 2).toUpperCase() || "U"}
              </AvatarFallback>
          </Avatar>
        </Button>
        </motion.div>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 mt-1 p-2 rounded-xl shadow-lg border-primary/10">
        <DropdownMenuLabel className="font-medium">
          <div className="flex flex-col">
            <span>{user?.name}</span>
            <span className="text-xs text-muted-foreground">{user?.email}</span>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => navigate('/')} className="rounded-md cursor-pointer">
          <Home className="mr-2 h-4 w-4" />
          <span>Dashboard</span>
        </DropdownMenuItem>
        {user?.role === UserRole.APP_OWNER && (
          <DropdownMenuItem onClick={() => navigate('/configure-users')} className="rounded-md cursor-pointer">
            <UserIcon className="mr-2 h-4 w-4" />
            <span>Users</span>
          </DropdownMenuItem>
        )}
        {user?.role === UserRole.APP_OWNER && (
          <DropdownMenuItem onClick={() => navigate('/companies')} className="rounded-md cursor-pointer">
            <Building2 className="mr-2 h-4 w-4" />
            <span>Companies</span>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={() => navigate('/analytics')} className="rounded-md cursor-pointer">
          <CreditCard className="mr-2 h-4 w-4" />
          <span>Analytics</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => navigate('/settings')} className="rounded-md cursor-pointer">
          <Settings className="mr-2 h-4 w-4" />
          <span>Settings</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onLogout} className="rounded-md cursor-pointer text-red-500 hover:text-red-600 focus:text-red-600">
          <LogOut className="mr-2 h-4 w-4" />
          <span>Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

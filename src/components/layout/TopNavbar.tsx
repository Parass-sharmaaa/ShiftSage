import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/auth";
import { UserDropdown } from "./UserDropdown";
import { NotificationsDropdown } from "./NotificationsDropdown";
import { ThemeToggle } from "./ThemeToggle";
import { RoleSwitch } from "@/components/auth/RoleSwitch";
import ShiftSageLogo from "@/images/Shift-Sage.png";

export function TopNavbar() {
  const { user } = useAuth();
  
  if (!user) return null;

  return (
    <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-16 items-center px-4 md:px-6">
        <div className="flex-1">
          <Link to="/" className="flex items-center gap-2">
            <img src={ShiftSageLogo} alt="ShiftSage Logo" className="h-9 w-9" />
            <h1 className="font-bold text-2xl text-foreground">ShiftSage</h1>
          </Link>
        </div>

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

import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/auth";
import { UserDropdown } from "./UserDropdown";
import { NotificationsDropdown } from "./NotificationsDropdown";
import { ThemeToggle } from "./ThemeToggle";
import { RoleSwitch } from "@/components/auth/RoleSwitch";
import ShiftSageLogo from "@/images/Shift-Sage.png";
import React, { useState } from "react";
import NewOvertimeRequestModal from "@/components/overtime/NewOvertimeRequestModal";

export function TopNavbar() {
  const { user } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);
  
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
          {/* + New Overtime button for authorized roles */}
          {user && [
            'department_head',
            'plant_manager',
            'super_admin',
            'app_owner',
          ].includes(user.role) && (
            <>
              <button
                type="button"
                className="ml-2 px-4 py-2 rounded-2xl bg-primary text-primary-foreground shadow-md text-sm font-semibold hover:bg-primary/90 transition"
                onClick={() => setModalOpen(true)}
              >
                <span className="mr-2">+</span>New Overtime
              </button>
              <NewOvertimeRequestModal
                open={modalOpen}
                onOpenChange={setModalOpen}
                userRole={user.role as import("@/types").UserRole}
                userDepartment={user.department}
                companyId={user.companyId}
                companyMaxHours={user.companyMaxHours || 40}
              />
            </>
          )}
          <ThemeToggle />
          <NotificationsDropdown />
          <UserDropdown />
        </div>
      </div>
    </header>
  );
}

export default TopNavbar;

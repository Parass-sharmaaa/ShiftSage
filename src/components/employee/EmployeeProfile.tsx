
import { useState, useEffect } from "react"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import ErrorBoundary from "@/components/common/ErrorBoundary"
import { toast } from "sonner"

// Import the refactored components
import { ProfileHeader } from "./profile/ProfileHeader"
import { OverviewTabContent } from "./profile/OverviewTabContent"
import { PersonalTabContent } from "./profile/PersonalTabContent"
import { OvertimeTabContent } from "./profile/OvertimeTabContent"
import { ProfileActionButtons } from "./profile/ProfileActionButtons"

interface EmployeeProfileProps {
  employee: {
    id: string
    name: string
    email: string
    role: string
    department: string
    shift: string
    position: string
    phone?: string
    hireDate?: string
    status?: string
    residency?: string
    address?: string
    bio?: string
  }
  onClose: () => void
}

export function EmployeeProfile({ employee, onClose }: EmployeeProfileProps) {
  const [activeTab, setActiveTab] = useState("overview");
  
  // Remove detailed logging for component lifecycle and error tracking
  useEffect(() => {
    try {
      // Employee profile mounted
    } catch (error) {
      console.error('Error in EmployeeProfile mount');
    }
    
    return () => {
      try {
        // Employee profile unmounting
      } catch (error) {
        console.error('Error in EmployeeProfile unmount');
      }
    };
  }, [employee]);

  // Safely handle tab changes
  const handleTabChange = (value: string) => {
    try {
      setActiveTab(value);
    } catch (error) {
      console.error('Error changing tab');
      toast.error('Failed to change tab');
    }
  };

  // Handle close action properly - simplified to avoid timing issues
  const handleClose = () => {
    try {
      // Reset state immediately
      setActiveTab("overview");
      // Call onClose directly without setTimeout which can cause issues
      onClose();
    } catch (error) {
      console.error('Error in profile close handler');
      toast.error('Failed to close profile properly');
      onClose();
    }
  };

  // Safety check in case employee is null
  if (!employee) {
    console.error('Employee profile rendered with null employee');
    return <div className="p-4">Employee data not available</div>;
  }

  return (
    <ErrorBoundary>
      <div className="space-y-6">
        <ProfileHeader employee={employee} />

        <Tabs defaultValue="overview" value={activeTab} onValueChange={handleTabChange}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="personal">Personal Details</TabsTrigger>
            <TabsTrigger value="overtime">Overtime History</TabsTrigger>
          </TabsList>
          
          <TabsContent value="overview" className="space-y-6">
            <OverviewTabContent employee={employee} />
          </TabsContent>
          
          <TabsContent value="personal">
            <PersonalTabContent employee={employee} />
          </TabsContent>
          
          <TabsContent value="overtime">
            <OvertimeTabContent />
          </TabsContent>
        </Tabs>
        
        <ProfileActionButtons onClose={handleClose} />
      </div>
    </ErrorBoundary>
  );
}


import { useState, useEffect } from "react"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import ErrorBoundary from "@/components/common/ErrorBoundary"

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
  
  // Add logging for component lifecycle and error tracking
  useEffect(() => {
    console.log('EmployeeProfile mounted:', employee?.id);
    
    return () => {
      console.log('EmployeeProfile unmounting:', employee?.id);
    };
  }, [employee]);

  // Safely handle tab changes
  const handleTabChange = (value: string) => {
    console.log('Changing tab to:', value);
    try {
      setActiveTab(value);
    } catch (error) {
      console.error('Error changing tab:', error);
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
        
        <ProfileActionButtons onClose={onClose} />
      </div>
    </ErrorBoundary>
  );
}

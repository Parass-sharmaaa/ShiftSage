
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
  
  // Add logging for component lifecycle and error tracking
  useEffect(() => {
    try {
      console.log('EmployeeProfile mounted for employee:', employee?.id);
      
      // Log important employee details for debugging
      if (employee) {
        console.log('Employee details loaded:', {
          id: employee.id,
          name: employee.name,
          role: employee.role,
          department: employee.department
        });
      }
    } catch (error) {
      console.error('Error in EmployeeProfile mount:', error);
    }
    
    return () => {
      try {
        console.log('EmployeeProfile unmounting for employee:', employee?.id);
      } catch (error) {
        console.error('Error in EmployeeProfile unmount:', error);
      }
    };
  }, [employee]);

  // Safely handle tab changes
  const handleTabChange = (value: string) => {
    try {
      console.log('Changing profile tab to:', value);
      setActiveTab(value);
    } catch (error) {
      console.error('Error changing tab:', error);
      toast.error('Failed to change tab');
    }
  };

  // Handle close action properly
  const handleClose = () => {
    try {
      console.log('Handling close action in EmployeeProfile');
      // Reset state before closing
      setActiveTab("overview");
      // Wait a tick before calling onClose to ensure React state updates complete
      setTimeout(() => {
        onClose();
      }, 0);
    } catch (error) {
      console.error('Error in profile close handler:', error);
      toast.error('Failed to close profile properly');
      // Attempt to close anyway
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

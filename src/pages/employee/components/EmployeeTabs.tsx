
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Clock } from "lucide-react";
import { EmployeesSection } from "@/components/employee/EmployeesSection";
import { OvertimeSection } from "@/components/overtime/OvertimeSection";
import { Employee } from "../hooks/useEmployeeManagement";

interface EmployeeTabsProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onViewProfile: (employee: Employee) => void;
  onEdit: (employee: Employee) => void;
  onViewOvertimeHistory: (employee: Employee) => void;
  onChangeDepartment: (employee: Employee) => void;
  onChangeStatus: (employee: Employee) => void;
}

export function EmployeeTabs({
  activeTab,
  setActiveTab,
  onViewProfile,
  onEdit,
  onViewOvertimeHistory,
  onChangeDepartment,
  onChangeStatus
}: EmployeeTabsProps) {
  return (
    <Tabs defaultValue="employees" value={activeTab} onValueChange={setActiveTab}>
      <TabsList className="grid w-full md:w-auto grid-cols-2">
        <TabsTrigger value="employees" className="flex items-center gap-2">
          <Users className="h-4 w-4" />
          <span>Employees</span>
        </TabsTrigger>
        <TabsTrigger value="overtime" className="flex items-center gap-2">
          <Clock className="h-4 w-4" />
          <span>Overtime</span>
        </TabsTrigger>
      </TabsList>
      
      <TabsContent value="employees" className="mt-6">
        <EmployeesSection
          onViewProfile={onViewProfile}
          onEdit={onEdit}
          onViewOvertimeHistory={onViewOvertimeHistory}
          onChangeDepartment={onChangeDepartment}
          onChangeStatus={onChangeStatus}
        />
      </TabsContent>
      
      <TabsContent value="overtime" className="mt-6">
        <OvertimeSection />
      </TabsContent>
    </Tabs>
  );
}

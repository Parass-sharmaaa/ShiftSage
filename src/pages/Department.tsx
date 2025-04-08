
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/auth";
import { useOvertime } from "@/contexts/overtime";
import ErrorDisplay from "@/components/analytics/ErrorDisplay";
import DepartmentOverviewTab from "@/components/analytics/DepartmentOverviewTab";
import DepartmentEmployeesTab from "@/components/analytics/DepartmentEmployeesTab";
import DepartmentTrendsTab from "@/components/analytics/DepartmentTrendsTab";
import DepartmentScheduleTab from "@/components/department/DepartmentScheduleTab";
import RequestStatusChart from "@/components/analytics/RequestStatusChart";

const Department = () => {
  const { user } = useAuth();
  const { 
    getDepartmentRequests, 
    getOvertimeByDepartment, 
    getOvertimeTrend,
    loading, 
    error 
  } = useOvertime();
  const [activeTab, setActiveTab] = useState("overview");
  const [chartsReady, setChartsReady] = useState(true);
  
  if (!user) return null;
  
  const departmentRequests = getDepartmentRequests();
  const overtimeByDepartment = getOvertimeByDepartment();
  const overtimeTrend = getOvertimeTrend();
  
  const approvedRequests = departmentRequests.filter(req => req.status === 'approved');
  const rejectedRequests = departmentRequests.filter(req => req.status === 'rejected');
  const pendingRequests = departmentRequests.filter(req => req.status === 'pending');
  
  const statusData = [
    { name: 'Approved', value: approvedRequests.length },
    { name: 'Rejected', value: rejectedRequests.length },
    { name: 'Pending', value: pendingRequests.length }
  ];
  
  if (error) {
    return <ErrorDisplay message={error} />;
  }
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Department Dashboard</h1>
        <p className="text-muted-foreground">
          Manage overtime and view analytics for {user.department}
        </p>
      </div>
      
      <Tabs defaultValue="overview" value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="employees">Employee Analysis</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="schedule">Department Schedule</TabsTrigger>
        </TabsList>
        
        <TabsContent value="overview" className="space-y-6">
          <DepartmentOverviewTab departmentRequests={departmentRequests} />
          <RequestStatusChart statusData={statusData} isLoading={!chartsReady} />
        </TabsContent>
        
        <TabsContent value="employees" className="space-y-6">
          <DepartmentEmployeesTab 
            departmentRequests={departmentRequests} 
            chartsReady={chartsReady} 
          />
        </TabsContent>
        
        <TabsContent value="trends" className="space-y-6">
          <DepartmentTrendsTab 
            overtimeTrend={overtimeTrend} 
            chartsReady={chartsReady} 
          />
        </TabsContent>
        
        <TabsContent value="schedule" className="space-y-6">
          <DepartmentScheduleTab department={user.department} />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Department;

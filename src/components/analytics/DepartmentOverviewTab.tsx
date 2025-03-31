
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { OvertimeRequest } from "@/types"

interface DepartmentOverviewTabProps {
  departmentRequests: OvertimeRequest[]
}

const DepartmentOverviewTab = ({ departmentRequests }: DepartmentOverviewTabProps) => {
  const approvedRequests = departmentRequests.filter(req => req.status === 'approved')
  const pendingRequests = departmentRequests.filter(req => req.status === 'pending')
  
  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Overtime Requests</CardTitle>
            <CardDescription>For department</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{departmentRequests.length}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Approved Hours</CardTitle>
            <CardDescription>Approved overtime hours</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {approvedRequests.reduce((sum, req) => sum + req.hours, 0).toFixed(1)}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
            <CardDescription>Awaiting approval</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{pendingRequests.length}</div>
          </CardContent>
        </Card>
      </div>
      
      <RequestStatusPieChart departmentRequests={departmentRequests} />
    </div>
  )
}

export default DepartmentOverviewTab

// Subcomponent for the request status pie chart
const RequestStatusPieChart = ({ departmentRequests }: { departmentRequests: OvertimeRequest[] }) => {
  const approvedRequests = departmentRequests.filter(req => req.status === 'approved')
  const rejectedRequests = departmentRequests.filter(req => req.status === 'rejected')
  const pendingRequests = departmentRequests.filter(req => req.status === 'pending')
  
  const statusData = [
    { name: 'Approved', value: approvedRequests.length },
    { name: 'Rejected', value: rejectedRequests.length },
    { name: 'Pending', value: pendingRequests.length }
  ]
  
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#A569BD', '#5DADE2', '#58D68D'];
  
  return (
    <Card className="overflow-hidden">
      <CardHeader>
        <CardTitle>Request Status Distribution</CardTitle>
        <CardDescription>Breakdown of request status for department</CardDescription>
      </CardHeader>
      <CardContent className="pb-10">
        <div className="h-[350px] w-full">
          {/* This is a placeholder for the actual chart rendering that depends on chartsReady */}
          {/* The actual chart rendering will be done in the parent component */}
        </div>
      </CardContent>
    </Card>
  );
};

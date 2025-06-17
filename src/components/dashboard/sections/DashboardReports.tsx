import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import ReportGenerator from "@/components/reports/ReportGenerator"
import DailyOvertimeReport from "@/components/reports/DailyOvertimeReport"
import DepartmentAllocationReport from "@/components/reports/DepartmentAllocationReport"

const DashboardReports = () => {
  const [activeReportTab, setActiveReportTab] = useState("daily-overtime")

  return (
    <div className="w-full overflow-x-auto">
      <div className="space-y-6">
        {/* Report Generator Section */}
        <Card>
          <CardHeader>
            <CardTitle>Report Generator</CardTitle>
            <CardDescription>Generate custom reports for overtime analysis</CardDescription>
          </CardHeader>
          <CardContent>
            <ReportGenerator />
          </CardContent>
        </Card>

        {/* Report Viewer Section */}
        <Card>
          <CardContent className="p-0">
            <Tabs defaultValue="daily-overtime" value={activeReportTab} onValueChange={setActiveReportTab}>
              <div className="border-b px-3">
                <TabsList className="bg-transparent h-12">
                  <TabsTrigger value="daily-overtime" className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-none">
                    Daily Overtime
                  </TabsTrigger>
                  <TabsTrigger value="department-allocation" className="data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-none">
                    Department Allocation
                  </TabsTrigger>
                </TabsList>
              </div>
              
              <div className="p-6">
                <TabsContent value="daily-overtime" className="m-0">
                  <DailyOvertimeReport />
                </TabsContent>
                <TabsContent value="department-allocation" className="m-0">
                  <DepartmentAllocationReport />
                </TabsContent>
              </div>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default DashboardReports

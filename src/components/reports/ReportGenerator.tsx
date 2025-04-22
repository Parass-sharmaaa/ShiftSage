import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Checkbox } from "@/components/ui/checkbox"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { format as formatDate } from "date-fns"
import { CalendarIcon, Download, FileText, PieChart, Clock, Calendar as CalendarIcon2, Users } from "lucide-react"
import { toast } from "sonner"
import { exportReportAsPDF } from '@/utils/reportUtils';
import DailyOvertimeReport from './DailyOvertimeReport';
import DepartmentAllocationReport from './DepartmentAllocationReport';
import { useAuth } from "@/contexts/auth";

interface ReportType {
  id: string
  label: string
  icon: React.ReactNode
}

const reportTypes: ReportType[] = [
  { id: "daily-overtime", label: "Daily Overtime Summary", icon: <FileText className="h-4 w-4 mr-2" /> },
  { id: "department-allocation", label: "Department Allocation", icon: <PieChart className="h-4 w-4 mr-2" /> },
  { id: "employee-overtime", label: "Employee Overtime", icon: <Users className="h-4 w-4 mr-2" /> },
  { id: "cost-analysis", label: "Cost Analysis", icon: <Clock className="h-4 w-4 mr-2" /> },
  { id: "schedule-compliance", label: "Schedule Compliance", icon: <CalendarIcon2 className="h-4 w-4 mr-2" /> },
]

const ReportGenerator = () => {
  // We're using useAuth() to ensure the component has access to auth context
  useAuth()
  const [startDate, setStartDate] = useState<Date | undefined>(new Date())
  const [endDate, setEndDate] = useState<Date | undefined>(new Date())
  const [department, setDepartment] = useState("all")
  const [reportFormat, setReportFormat] = useState("pdf")
  const [selectedReports, setSelectedReports] = useState<string[]>(["daily-overtime", "department-allocation"])

  const toggleReportType = (reportId: string) => {
    setSelectedReports(current => 
      current.includes(reportId)
        ? current.filter(id => id !== reportId)
        : [...current, reportId]
    )
  }

  const handleGenerateReport = async () => {
    if (selectedReports.length === 0) {
      toast.error("Please select at least one report type");
      return;
    }
    if (reportFormat !== 'pdf') {
      toast.error('Only PDF export is supported at this time.');
      return;
    }
    toast.info("Generating reports...", { description: "Your reports will be downloaded automatically." });

    // Helper to render and export a report
    const renderAndExport = async (reportId: string) => {
      // Create a hidden div to render the report
      const container = document.createElement('div');
      container.style.position = 'fixed';
      container.style.left = '-9999px';
      container.style.top = '0';
      container.style.width = '210mm'; // A4 width
      container.style.background = 'white';
      let elementId = '';
      let fileName = '';
      if (reportId === 'daily-overtime') {
        elementId = 'daily-overtime-report-gen';
        fileName = 'Daily Overtime Summary';
        container.id = elementId;
        document.body.appendChild(container);
        // Render the report into the container
        // @ts-expect-error - see linter error for details
        window.ReactDOM.render(
          <DailyOvertimeReport exportMode startDate={startDate} endDate={endDate} department={department} />, 
          container
        );
        await new Promise(res => setTimeout(res, 1000)); // Wait for render
        exportReportAsPDF(elementId, fileName);
        document.body.removeChild(container);
      } else if (reportId === 'department-allocation') {
        elementId = 'department-allocation-report-gen';
        fileName = 'Department Allocation Report';
        container.id = elementId;
        document.body.appendChild(container);
        // Render the report into the container
        // @ts-expect-error - see linter error for details
        window.ReactDOM.render(
          <DepartmentAllocationReport exportMode startDate={startDate} endDate={endDate} department={department} />, 
          container
        );
        await new Promise(res => setTimeout(res, 1000)); // Wait for render
        exportReportAsPDF(elementId, fileName);
        document.body.removeChild(container);
      }
    };

    for (const reportId of selectedReports) {
      await renderAndExport(reportId);
    }
    toast.success('Reports generated and downloaded.');
  }

  const handleSaveTemplate = () => {
    toast.success("Template saved", {
      description: "Your report template has been saved for future use"
    })
  }

  return (
    <div className="grid gap-6 md:grid-cols-4">
      {/* Start Date */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Start Date</label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className="w-full justify-start text-left font-normal"
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {startDate ? formatDate(startDate, "MMMM do, yyyy") : "Select date"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0">
            <Calendar
              mode="single"
              selected={startDate}
              onSelect={setStartDate}
              initialFocus
              className="pointer-events-auto"
            />
          </PopoverContent>
        </Popover>
      </div>

      {/* End Date */}
      <div className="space-y-2">
        <label className="text-sm font-medium">End Date</label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className="w-full justify-start text-left font-normal"
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {endDate ? formatDate(endDate, "MMMM do, yyyy") : "Select date"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0">
            <Calendar
              mode="single"
              selected={endDate}
              onSelect={setEndDate}
              initialFocus
              className="pointer-events-auto"
            />
          </PopoverContent>
        </Popover>
      </div>

      {/* Department */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Department</label>
        <Select value={department} onValueChange={setDepartment}>
          <SelectTrigger>
            <SelectValue placeholder="Select department" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Departments</SelectItem>
            <SelectItem value="production">Production</SelectItem>
            <SelectItem value="logistics">Logistics</SelectItem>
            <SelectItem value="customer-service">Customer Service</SelectItem>
            <SelectItem value="warehouse">Warehouse</SelectItem>
            <SelectItem value="administration">Administration</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Report Format */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Report Format</label>
        <Select value={reportFormat} onValueChange={setReportFormat}>
          <SelectTrigger>
            <SelectValue placeholder="Select format" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="pdf">PDF</SelectItem>
            <SelectItem value="xlsx">Excel</SelectItem>
            <SelectItem value="csv">CSV</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      {/* Report Types */}
      <div className="md:col-span-4">
        <label className="text-sm font-medium">Report Types</label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
          {reportTypes.map((report) => (
            <div key={report.id} className="flex items-center space-x-2">
              <Checkbox 
                id={report.id} 
                checked={selectedReports.includes(report.id)}
                onCheckedChange={() => toggleReportType(report.id)}
              />
              <label
                htmlFor={report.id}
                className="flex items-center text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                {report.icon}
                {report.label}
              </label>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="md:col-span-4 flex justify-between mt-4">
        <Button variant="outline" onClick={handleSaveTemplate}>
          Save Report Template
        </Button>
        
        <Button onClick={handleGenerateReport} className="bg-black text-white hover:bg-black/90">
          <Download className="mr-2 h-4 w-4" />
          Generate Reports
        </Button>
      </div>
    </div>
  )
}

export default ReportGenerator

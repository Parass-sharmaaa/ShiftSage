import { useState, useEffect } from "react"
import { createRoot } from 'react-dom/client'
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Checkbox } from "@/components/ui/checkbox"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { format as formatDate } from "date-fns"
import { CalendarIcon, Download, FileText, PieChart } from "lucide-react"
import { toast } from "sonner"
import { exportReportAsPDF } from '@/utils/reportUtils';
import DailyOvertimeReport from './DailyOvertimeReport';
import DepartmentAllocationReport from './DepartmentAllocationReport';
import { useAuth } from "@/contexts/auth";
import { supabase } from "@/integrations/supabase/client"

interface ReportType {
  id: string
  label: string
  icon: React.ReactNode
}

// Define an interface for the Department object
interface Department {
  id: string
  name: string
}

const reportTypes: ReportType[] = [
  { id: "daily-overtime", label: "Daily Overtime Summary", icon: <FileText className="h-4 w-4 mr-2" /> },
  { id: "department-allocation", label: "Department Allocation", icon: <PieChart className="h-4 w-4 mr-2" /> },
]

const ReportGenerator = () => {
  // We're using useAuth() to ensure the component has access to auth context
  useAuth()
  const [startDate, setStartDate] = useState<Date | undefined>(new Date())
  const [endDate, setEndDate] = useState<Date | undefined>(new Date())
  const [department, setDepartment] = useState("all")
  const [reportFormat, setReportFormat] = useState("pdf")
  const [selectedReports, setSelectedReports] = useState<string[]>(["daily-overtime", "department-allocation"])
  const [departments, setDepartments] = useState<Department[]>([])

  // Fetch departments from Supabase
  useEffect(() => {
    const fetchDepartments = async () => {
      const { data, error } = await supabase
        .from('departments')
        // Select both id and name
        .select('id, name')
        .eq('is_del', 'N')
        .order('name')
      if (!error && data) {
        // Set the state with the array of Department objects
        setDepartments(data as Department[])
      } else if (error) {
        console.error("Error fetching departments:", error)
        toast.error("Failed to load departments.")
      }
    }
    fetchDepartments()
  }, [])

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
    toast.info("Generating reports...", { description: "Your reports will be downloaded automatically if successful." });

    const renderAndExport = async (reportId: string) => {
      const container = document.createElement('div');
      container.style.position = 'fixed';
      container.style.left = '-9999px';
      container.style.top = '0px';
      container.style.width = '210mm';
      container.style.height = 'auto';
      container.style.background = 'white';
      document.body.appendChild(container);

      const root = createRoot(container);
      let elementId = '';
      let fileName = '';
      let success = false;

      try {
        // console.log(`[ReportGenerator] About to render: ${reportId}, Start: ${startDate?.toISOString()}, End: ${endDate?.toISOString()}, Dept: ${department}, ExportMode: true`);

        if (reportId === 'daily-overtime') {
          elementId = 'daily-overtime-report-gen';
          fileName = 'Daily Overtime Summary';
          root.render(
            <DailyOvertimeReport exportMode startDate={startDate} endDate={endDate} department={department} />
          );
        } else if (reportId === 'department-allocation') {
          elementId = 'department-allocation-report-gen';
          fileName = 'Department Allocation Report';
          root.render(
            <DepartmentAllocationReport exportMode startDate={startDate} endDate={endDate} department={department} />
          );
        } else {
          console.warn('Unknown reportId for export:', reportId);
          // Ensure container is unmounted and removed if we bail early due to unknown reportId
          root.unmount(); 
          if (document.body.contains(container)) {
            document.body.removeChild(container);
          }
          return; 
        }

        let currentTimeoutDuration = 3500; // Default timeout
        if (reportId === 'department-allocation') {
          // console.log('[ReportGenerator] Using extended timeout (6000ms) for Department Allocation report.');
          currentTimeoutDuration = 6000; 
        } 
        // else {
        //   console.log(`[ReportGenerator] Using default timeout (${currentTimeoutDuration}ms) for ${reportId} report.`);
        // }

        await new Promise(resolve => setTimeout(resolve, currentTimeoutDuration));

        await exportReportAsPDF(elementId, fileName);
        success = true;
      } catch (error) {
        console.error(`Error generating ${fileName}:`, error);
        toast.error(`Failed to generate or export ${fileName}. Please check console for details.`);
      } finally {
        root.unmount();
        if (document.body.contains(container)) {
          document.body.removeChild(container);
        }
      }
      return success;
    };

    let allSuccessful = true;
    for (const reportId of selectedReports) {
      const result = await renderAndExport(reportId);
      if (!result) allSuccessful = false;
    }

    if (selectedReports.length > 0) {
      if (allSuccessful) {
        toast.success('All selected reports processed and downloads initiated.');
      } else {
        toast.warning('Some reports failed to generate. Please check notifications and console.');
      }
    }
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
            {departments.map((dept) => (
              <SelectItem key={dept.id} value={dept.name}>{dept.name}</SelectItem>
            ))}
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

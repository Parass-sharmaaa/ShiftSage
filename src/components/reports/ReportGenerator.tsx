
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Checkbox } from "@/components/ui/checkbox"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { format as formatDate } from "date-fns"
import { CalendarIcon, Check, Download, FileText, PieChart, Clock, Calendar as CalendarIcon2, Users } from "lucide-react"
import { toast } from "sonner"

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

  const handleGenerateReport = () => {
    if (selectedReports.length === 0) {
      toast.error("Please select at least one report type")
      return
    }

    toast.success("Generating reports", {
      description: "Your reports will be ready in a few moments"
    })

    // In a real app, this would call a backend API to generate reports
    setTimeout(() => {
      toast.success("Reports ready", {
        description: "Your reports have been generated and are ready to download"
      })
    }, 1500)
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

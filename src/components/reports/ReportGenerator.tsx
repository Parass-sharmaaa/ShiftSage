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
import { OvertimeRequest } from "@/types"
import * as XLSX from 'xlsx';
import { useOvertime } from '@/contexts/overtime/useOvertime';
import { OvertimeStatus, TimeRange } from '@/types/enums';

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

interface ReportGeneratorProps {
  startDate: Date | undefined;
  setStartDate: (date: Date | undefined) => void;
  endDate: Date | undefined;
  setEndDate: (date: Date | undefined) => void;
}

const ReportGenerator = ({ startDate, setStartDate, endDate, setEndDate }: ReportGeneratorProps) => {
  // We're using useAuth() to ensure the component has access to auth context
  useAuth()
  const { overtimeRequests, loading } = useOvertime();
  const [department, setDepartment] = useState(TimeRange.ALL)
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
    if (reportFormat === 'pdf') {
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
              <DailyOvertimeReport
                exportMode
                startDate={startDate}
                endDate={endDate}
                overtimeRequests={overtimeRequests}
                loading={loading}
              />
            );
          } else if (reportId === 'department-allocation') {
            elementId = 'department-allocation-report-gen';
            fileName = 'Department Allocation Report';
            root.render(
              <DepartmentAllocationReport
                exportMode
                startDate={startDate}
                endDate={endDate}
                // TODO: Pass correct data if needed
              />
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
            // Use extended timeout for Department Allocation report (heavier UI)
            currentTimeoutDuration = 7000;
          } else if (reportId === 'daily-overtime') {
            // Use slightly longer timeout for Daily Overtime report
            currentTimeoutDuration = 5000;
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
      return;
    }
    if (reportFormat === "excel") {
      toast.info('Generating Excel reports...');
      for (const reportId of selectedReports) {
        if (reportId === 'daily-overtime') {
          // Fetch daily overtime data (same as DailyOvertimeReport)
          const { data: depts } = await supabase
            .from('departments')
            .select('name')
            .order('name');
          const departmentList = Array.from(new Set((depts || []).map((d: any) => d.name))).sort();
          let query = supabase
            .from('overtime_requests')
            .select('department, date, hours, shift_assignment_id, shift_id')
            .eq('status', OvertimeStatus.APPROVED);
          if (department && department !== TimeRange.ALL) {
            query = query.eq('department', department);
          }
          if (startDate) {
            query = query.gte('date', formatDate(startDate, 'yyyy-MM-dd'));
          }
          if (endDate) {
            query = query.lte('date', formatDate(endDate, 'yyyy-MM-dd'));
          }
          const { data: overtimeRequests } = await query;
          // Generate all dates in range
          const allDates = getAllDatesInRange(startDate, endDate);
          // Group requests by date
          const requestsByDate: Record<string, OvertimeRequest[]> = {};
          (overtimeRequests || []).forEach((req: OvertimeRequest) => {
            if (!req.date) return;
            if (!requestsByDate[req.date]) requestsByDate[req.date] = [];
            requestsByDate[req.date].push(req);
          });
          // Build rows for every date in range
          const rows = allDates.map(dateObj => {
            const dateStr = formatDate(dateObj, 'yyyy-MM-dd');
            const displayDate = formatDate(dateObj, 'MMM dd, yyyy');
            const row = {
              date: displayDate,
              total: 0,
              ...Object.fromEntries(departmentList.map(dept => [dept, 0]))
            };
            (requestsByDate[dateStr] || []).forEach((req: any) => {
              if (req.department && departmentList.includes(req.department)) {
                const hours = Number(req.hours) || 0;
                row[req.department] = (Number(row[req.department]) || 0) + hours;
                row.total = (Number(row.total) || 0) + hours;
              }
            });
            return row;
          });
          exportDailyOvertimeToExcel(rows, departmentList);
        } else if (reportId === 'department-allocation') {
          // Fetch department allocation data (same as DepartmentAllocationReport)
          const { data: departments } = await supabase
            .from('departments')
            .select('name')
            .order('name');
          const { data: employees } = await supabase
            .from('employees')
            .select('department')
            .not('department', 'is', null);
          const empCountMap: Record<string, number> = {};
          (employees || []).forEach((emp: any) => {
            if (!emp.department) return;
            empCountMap[emp.department] = Number(empCountMap[emp.department] || 0) + 1;
          });
          let query = supabase
            .from('overtime_requests')
            .select('department, hours, shift_assignment_id, shift_id')
            .eq('status', OvertimeStatus.APPROVED);
          if (department && department !== TimeRange.ALL) {
            query = query.eq('department', department);
          }
          if (startDate) {
            query = query.gte('date', formatDate(startDate, 'yyyy-MM-dd'));
          }
          if (endDate) {
            query = query.lte('date', formatDate(endDate, 'yyyy-MM-dd'));
          }
          const { data: overtimeRequests } = await query;
          const deptHours: Record<string, number> = {};
          (overtimeRequests || []).forEach((req: any) => {
            if (!req.department) return;
            deptHours[req.department] = Number(deptHours[req.department] || 0) + Number(req.hours || 0);
          });
          const totalHours = Object.values(deptHours).reduce((sum: number, hours: number) => sum + hours, 0);
          const chartData = (departments || [])
            .map((dept: any) => {
              const hours = deptHours[dept.name] || 0;
              const empCount = empCountMap[dept.name] || 0;
              return {
                name: dept.name,
                value: Number(hours.toFixed(1)),
                percentage: totalHours ? Number(((hours / totalHours) * 100).toFixed(1)) : 0,
                avgPerEmployee: empCount ? Number((hours / empCount).toFixed(1)) : null
              };
            })
            .filter(d => d.value > 0)
            .sort((a, b) => b.value - a.value);
          exportDepartmentAllocationToExcel(chartData);
        }
      }
      toast.success('Excel reports generated and downloaded.');
      return;
    }
  }

  const handleSaveTemplate = () => {
    toast.success("Template saved", {
      description: "Your report template has been saved for future use"
    })
  }

  const exportDailyOvertimeToExcel = (data, departmentList) => {
    if (!data || !data.length) return;
    const wsData = [];
    // Header
    wsData.push(['Date', ...departmentList, 'Total']);
    // Rows
    data.forEach(row => {
      wsData.push([
        row.date,
        ...departmentList.map(dept => Number(row[dept]).toFixed(1)),
        Number(row.total).toFixed(1)
      ]);
    });
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Daily Overtime');
    try {
      XLSX.writeFile(wb, 'DailyOvertimeReport.xlsx', { bookType: 'xlsx', type: 'binary' });
    } catch {
      toast.error('Failed to download Daily Overtime Excel report.');
    }
  };

  const exportDepartmentAllocationToExcel = (data) => {
    if (!data || !data.length) return;
    const wsData = [];
    wsData.push(['Department', 'Hours', 'Percentage', 'Avg. Per Employee']);
    data.forEach(row => {
      wsData.push([
        row.name,
        row.value,
        row.percentage,
        row.avgPerEmployee !== null ? row.avgPerEmployee : ''
      ]);
    });
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Department Allocation');
    try {
      XLSX.writeFile(wb, 'DepartmentAllocationReport.xlsx', { bookType: 'xlsx', type: 'binary' });
    } catch {
      try {
        const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
        const blob = new Blob([wbout], { type: 'application/octet-stream' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'DepartmentAllocationReport.xlsx';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      } catch {
        toast.error('Failed to download Department Allocation Excel report.');
      }
    }
  };

  // Helper to generate all dates between two dates (inclusive)
  const getAllDatesInRange = (start, end) => {
    const dates = [];
    const current = new Date(start);
    current.setHours(0,0,0,0);
    const last = new Date(end);
    last.setHours(0,0,0,0);
    while (current <= last) {
      dates.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    return dates;
  };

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
        <Select value={department} onValueChange={(value) => setDepartment(value as TimeRange)}>
          <SelectTrigger>
            <SelectValue placeholder="Select department" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={TimeRange.ALL}>All Departments</SelectItem>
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
            <SelectItem value="excel">Excel</SelectItem>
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
        
        <Button onClick={handleGenerateReport} variant="secondary">
          <Download className="mr-2 h-4 w-4" />
          Generate Reports
        </Button>
      </div>
    </div>
  )
}

export default ReportGenerator

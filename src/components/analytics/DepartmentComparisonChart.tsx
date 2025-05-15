import { useState, useMemo, forwardRef, useImperativeHandle } from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card"
import { Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DepartmentComparison } from "@/types"
import AnalyticsTabs from "./AnalyticsTabs"
import { useAuth } from "@/contexts/auth"

interface DepartmentComparisonChartProps {
  data: DepartmentComparison[]
  title?: string
  description?: string
  standalone?: boolean // When true, renders without Card container
  showTabs?: boolean // When false, hides the tabs
  activeTab?: string // Force a specific tab to be active
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    value: number;
    payload: {
      name: string;
      hours: number;
    };
  }>;
}

interface EmployeeData {
  name: string;
  hours: number;
  department?: string;
}

interface DepartmentData {
  name: string;
  hours: number;
}

interface DepartmentComparisonChartHandle {
  download: () => void;
}

const CustomTooltip = ({ active, payload }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white p-2 rounded-lg shadow-md border">
        <p className="font-medium">{data.name}</p>
        <p className="text-sm text-muted-foreground">
          {data.hours.toFixed(1)} hours
        </p>
      </div>
    );
  }
  return null;
};

const DepartmentComparisonChart = forwardRef<DepartmentComparisonChartHandle, DepartmentComparisonChartProps>(
  function DepartmentComparisonChart(
    { 
  data, 
  description = "Overtime hours by department",
  standalone = false,
  showTabs = true,
  activeTab: forcedActiveTab
    },
    ref
  ) {
  const { user } = useAuth();
  const [activeTabState, setActiveTabState] = useState("hours")
  
  // Use the forced activeTab if provided, otherwise use the state
  const activeTab = forcedActiveTab || activeTabState
  
  const tabs = [
    { id: "hours", label: "Hours" },
    { id: "per_employee", label: "Per Employee" }
  ]

  // Process data for the "Per Employee" tab
  const employeeData = useMemo<EmployeeData[]>(() => {
    if (!data?.length || activeTab !== "per_employee") return [];

    const relevantEmployeeBreakdowns: { name: string; hours: number; department?: string }[] = [];

    if (user?.role === "department_head" && user.department && Array.isArray(user.department)) {
      // Collect employeeBreakdown from all departments the user manages
      user.department.forEach(userDeptName => {
        const deptSpecificData = data.find(d => d.department === userDeptName);
        if (deptSpecificData && deptSpecificData.employeeBreakdown) {
          deptSpecificData.employeeBreakdown.forEach(emp => {
            relevantEmployeeBreakdowns.push({ ...emp, department: deptSpecificData.department });
          });
        }
      });
    } else {
      // For other roles or if user.department is not an array (e.g. single admin view)
      // Flatten all employeeBreakdowns from the input data
      data.forEach(deptData => {
        if (deptData.employeeBreakdown) {
          deptData.employeeBreakdown.forEach(emp => {
            relevantEmployeeBreakdowns.push({ ...emp, department: deptData.department });
          });
        }
      });
    }

    // Aggregate hours for employees who might appear in multiple department breakdowns
    const aggregatedEmployees: { [name: string]: EmployeeData } = {};
    relevantEmployeeBreakdowns.forEach(emp => {
      if (!aggregatedEmployees[emp.name]) {
        aggregatedEmployees[emp.name] = { name: emp.name, hours: 0, department: emp.department }; // Keep first department seen for simplicity
      }
      aggregatedEmployees[emp.name].hours += emp.hours;
    });

    return Object.values(aggregatedEmployees);

  }, [data, user, activeTab]);
  
  // Sort data for chart display (Top 5)
  const sortedData = useMemo<(EmployeeData | DepartmentData)[]>(() => {
    if (activeTab === "per_employee") {
      return [...employeeData]
        .filter(emp => emp.hours > 0) // Ensure hours are positive
        .sort((a, b) => b.hours - a.hours)
        .slice(0, 10); // Show top 10 employees for more detail, or keep 5
    } else {
      // For "hours" tab, process department totals from the input 'data'
      // The input 'data' from useDepartmentComparison is already {department, hours, perEmployee, employeeBreakdown}
      return data
        .map(dept => ({
          name: dept.department, // This is the department name
          hours: dept.hours       // This is the total hours for that department
        }))
        .filter(dept => dept.hours > 0) // Ensure hours are positive
        .sort((a, b) => b.hours - a.hours)
        .slice(0, 10); // Show top 10 departments, or keep 5
    }
  }, [employeeData, data, activeTab]);

  // Handle CSV download
  const handleDownload = () => {
    if (!sortedData.length) return;

    const headers = activeTab === "per_employee" 
      ? ["Name", "Hours", "Department"]
      : ["Department", "Hours"];

    const csvData = activeTab === "per_employee"
      ? (sortedData as EmployeeData[]).map(emp => [
          emp.name,
          emp.hours.toFixed(1),
          emp.department || user?.department || "-"
        ])
      : (sortedData as DepartmentData[]).map(dept => [
          dept.name,
          dept.hours.toFixed(1)
        ]);

    const csvContent = [
      headers.join(","),
      ...csvData.map(row => row.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `overtime_${activeTab}_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  // Chart content that will be used in both standalone and card modes
  const chartContent = (
    <>
      {showTabs && (
        <div className="px-6">
          <AnalyticsTabs 
            tabs={tabs} 
            activeTab={activeTab} 
            onChange={setActiveTabState}
            variant="outline"
          />
        </div>
      )}
      
      <div className="h-80 mt-4">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart
            data={sortedData}
            layout="vertical"
            margin={{ top: 20, right: 30, left: -60, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
            <XAxis 
              type="number"
              axisLine={{ stroke: 'hsl(var(--chart-label))' }}
              tickLine={false}
              tickMargin={10}
              domain={[0, 'dataMax + 20']}
              tickFormatter={(value) => `${value}h`}
              stroke="hsl(var(--chart-label))"
              tick={{ fill: 'hsl(var(--chart-label))' }}
            />
            <YAxis 
              type="category" 
              dataKey="name" 
              width={150}
              tick={{ fontSize: 12 }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar 
              dataKey="hours" 
              name="Hours"
              radius={[0, 4, 4, 0]}
              fill="hsl(217.2 91.2% 59.8%)" // Consistent blue color
              label={{ 
                position: 'right', 
                formatter: (value) => `${value}h`,
                fill: 'hsl(var(--chart-label))',
                fontSize: 12
              }}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </>
  );
    
    useImperativeHandle(ref, () => ({
      download: handleDownload
    }));
  
  // If standalone mode is enabled, return just the chart content
  if (standalone) {
    return chartContent;
  }
  
  // Otherwise return the chart wrapped in a Card
  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-0">
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="text-2xl font-bold">Monthly Department Comparison</CardTitle>
            <CardDescription className="text-base mt-1">
              {description}
            </CardDescription>
          </div>
          <Button 
            variant="outline" 
            size="icon"
            onClick={handleDownload}
            disabled={!sortedData.length}
          >
            <Download className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="p-0 pt-6">
        {chartContent}
      </CardContent>
    </Card>
    );
}
);

export default DepartmentComparisonChart;

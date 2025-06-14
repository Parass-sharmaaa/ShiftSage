import { useState, useMemo, forwardRef, useImperativeHandle } from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Cell,
} from "recharts"
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card"
import { BarChart3 } from "lucide-react"
import { DepartmentComparison } from "@/types"
import AnalyticsTabs from "./AnalyticsTabs"
import { useAuth } from "@/contexts/auth"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import ExportButton from "@/components/ui/ExportButton"

interface DepartmentComparisonChartProps {
  data: DepartmentComparison[]
  title?: string
  description?: string
  isLoading?: boolean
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
      department?: string;
      color?: string;
    };
  }>;
}

interface EmployeeData {
  name: string;
  hours: number;
  department?: string;
  color?: string;
}

interface DepartmentData {
  name: string;
  hours: number;
  color?: string;
}

interface DepartmentComparisonChartHandle {
  download: () => void;
}

// Gradient colors for chart bars
const GRADIENT_COLORS = [
  "#4338ca", // indigo-700
  "#3b82f6", // blue-500
  "#0ea5e9", // sky-500
  "#06b6d4", // cyan-500 
  "#0891b2", // cyan-600
  "#0e7490", // cyan-700
  "#155e75", // cyan-800
  "#164e63", // cyan-900
  "#1e40af", // blue-800
  "#1e3a8a", // blue-900
];

const CustomTooltip = ({ active, payload }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-card/95 p-3 rounded-lg shadow-lg border border-border/40 backdrop-blur-sm">
        <p className="font-semibold text-card-foreground">{data.name}</p>
        <p className="text-sm font-medium text-primary mt-1">
          {data.hours.toFixed(1)} hours
        </p>
        {data.department && (
          <p className="text-xs text-muted-foreground mt-1">
            {data.department}
          </p>
        )}
      </div>
    );
  }
  return null;
};

const DepartmentComparisonChart = forwardRef<DepartmentComparisonChartHandle, DepartmentComparisonChartProps>(
  function DepartmentComparisonChart(
    { 
      data, 
      title = "Monthly Department Comparison",
      description = "Overtime hours by department",
      isLoading = false,
      standalone = false,
      showTabs = true,
      activeTab: forcedActiveTab
    },
    ref
  ) {
  const { user } = useAuth();
  const [activeTabState, setActiveTabState] = useState("hours")
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);
  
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
        .slice(0, 10) // Show top 10 employees for more detail, or keep 5
        .map((item, index) => ({
          ...item,
          color: GRADIENT_COLORS[index % GRADIENT_COLORS.length]
        }));
    } else {
      // For "hours" tab, process department totals from the input 'data'
      return data
        .map(dept => ({
          name: dept.department, // This is the department name
          hours: dept.hours       // This is the total hours for that department
        }))
        .filter(dept => dept.hours > 0) // Ensure hours are positive
        .sort((a, b) => b.hours - a.hours)
        .slice(0, 10) // Show top 10 departments, or keep 5
        .map((item, index) => ({
          ...item,
          color: GRADIENT_COLORS[index % GRADIENT_COLORS.length]
        }));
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
            variant="pill"
            layoutIdPrefix="department-comparison"
          />
        </div>
      )}
      
      <div className={cn("h-80 mt-6", isLoading ? "opacity-50" : "")}>
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-pulse h-64 w-full bg-muted rounded-lg" />
          </div>
        ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="h-full"
        >
          <ResponsiveContainer width="100%" height={320}>
            <BarChart
              data={sortedData}
              layout="vertical"
              margin={{ top: 20, right: 40, left: 5, bottom: 20 }}
              barSize={26}
              barGap={4}
              onMouseMove={(data) => {
                if (data.activeTooltipIndex !== undefined) {
                  setHoveredBar(data.activeTooltipIndex);
                } else {
                  setHoveredBar(null);
                }
              }}
              onMouseLeave={() => setHoveredBar(null)}
            >
              <defs>
                {GRADIENT_COLORS.map((color, index) => (
                  <linearGradient
                    key={`gradient-${index}`}
                    id={`barGradient${index}`}
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="0"
                  >
                    <stop offset="0%" stopColor={color} stopOpacity={0.7} />
                    <stop offset="100%" stopColor={color} stopOpacity={0.9} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid 
                strokeDasharray="3 3" 
                horizontal={false} 
                stroke="hsl(var(--border)/50)"
              />
              <XAxis 
                type="number"
                axisLine={{ stroke: 'hsl(var(--muted-foreground)/40)' }}
                tickLine={false}
                tickMargin={12}
                domain={[0, 'dataMax + 20']}
                tickFormatter={(value) => `${value}h`}
                stroke="hsl(var(--muted-foreground)/60)"
                tick={{ fill: 'hsl(var(--muted-foreground))' }}
                fontSize={13}
              />
              <YAxis 
                type="category" 
                dataKey="name" 
                width={150}
                tick={{ fontSize: 13, fill: 'hsl(var(--foreground))' }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip 
                content={<CustomTooltip />} 
                cursor={{ fill: 'hsl(var(--accent)/40)' }}
              />
              <Bar 
                dataKey="hours" 
                name="Hours"
                radius={[0, 5, 5, 0]}
              >
                {sortedData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={`url(#barGradient${index % GRADIENT_COLORS.length})`}
                    filter={hoveredBar === index ? "drop-shadow(0px 0px 6px rgba(66, 153, 225, 0.5))" : undefined}
                    strokeWidth={hoveredBar === index ? 1 : 0}
                    stroke="hsl(var(--primary))"
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
        )}
      </div>
    </>
  );
    
    useImperativeHandle(ref, () => ({
      download: handleDownload
    }));

  // Render with or without Card container based on standalone prop
  if (standalone) {
    return chartContent;
  }

  return (
    <Card className="shadow-md hover:shadow-lg transition-shadow duration-200">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl font-bold flex items-center">
              <BarChart3 className="w-5 h-5 mr-2 text-primary" />
              {title}
            </CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
          <ExportButton onClick={handleDownload} disabled={!sortedData.length || isLoading} />
        </div>
      </CardHeader>
      <CardContent className="pt-0 pb-4">
        {chartContent}
      </CardContent>
    </Card>
  );
});

export default DepartmentComparisonChart;

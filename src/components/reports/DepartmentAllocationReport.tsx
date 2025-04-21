import { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Download } from 'lucide-react'
import { toast } from 'sonner'
import { exportReportAsPDF } from '@/utils/reportUtils'
import { supabase } from '@/integrations/supabase/client'
import { format as formatDate } from 'date-fns';

// Department colors
const COLORS = [
  '#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#A28CFF', '#FF6699', '#33CC99', '#FF6666', '#FFCC00', '#66CCCC'
];

interface DepartmentData {
  name: string;
  value: number;
  percentage: number;
  avgPerEmployee: number | null;
}

interface DepartmentAllocationReportProps {
  exportMode?: boolean;
  startDate?: Date;
  endDate?: Date;
  department?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Record<string, unknown>[];
}

const CustomTooltip = ({ active, payload }: CustomTooltipProps) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-2 border rounded shadow">
        <span className="font-semibold">{(payload[0] as { name?: string }).name}</span>
        <br />
        Hours: <span className="font-bold">{(payload[0] as { value?: number }).value}</span>
      </div>
    );
  }
  return null;
}

const DepartmentAllocationReport = ({ exportMode = false, startDate, endDate, department }: DepartmentAllocationReportProps) => {
  const [data, setData] = useState<DepartmentData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      let query = supabase
        .from('overtime_requests')
        .select('department, hours, date')
        .neq('status', 'rejected');
      if (department && department !== 'all') {
        query = query.eq('department', department);
      }
      if (startDate) {
        query = query.gte('date', formatDate(startDate, 'yyyy-MM-dd'));
      }
      if (endDate) {
        query = query.lte('date', formatDate(endDate, 'yyyy-MM-dd'));
      }
      const { data: overtimeRequests, error: overtimeError } = await query;
      if (overtimeError || !overtimeRequests) {
        setLoading(false);
        setData([]);
        return;
      }
      // Fetch all departments
      const { data: departments, error: deptError } = await supabase
        .from('departments')
        .select('name');
      if (deptError || !departments) {
        setLoading(false);
        setData([]);
        return;
      }
      // Fetch all employees
      const { data: employees, error: empError } = await supabase
        .from('employees')
        .select('department');
      if (empError || !employees) {
        setLoading(false);
        setData([]);
        return;
      }
      // Count employees per department
      const empCountMap: Record<string, number> = {};
      (employees as { department: string }[]).forEach(emp => {
        if (!emp.department) return;
        if (!empCountMap[emp.department]) empCountMap[emp.department] = 0;
        empCountMap[emp.department] += 1;
      });
      // Aggregate hours by department
      const deptMap: Record<string, number> = {};
      (overtimeRequests as { department: string; hours: number }[]).forEach(req => {
        if (!req.department) return;
        if (!deptMap[req.department]) deptMap[req.department] = 0;
        deptMap[req.department] += Number(req.hours) || 0;
      });
      // Prepare data for chart
      const total = Object.values(deptMap).reduce((sum, v) => sum + (typeof v === 'number' ? v : 0), 0);
      const chartData: DepartmentData[] = (departments as { name: string }[]).map(dept => {
        const value = deptMap[dept.name] || 0;
        const empCount = empCountMap[dept.name] || 0;
        return {
          name: dept.name,
          value,
          percentage: total ? Number(((value / total) * 100).toFixed(1)) : 0,
          avgPerEmployee: empCount > 0 ? Number((value / empCount).toFixed(1)) : null,
        };
      }).filter(d => d.value > 0);
      setData(chartData);
      setLoading(false);
    };
    fetchData();
  }, [startDate, endDate, department]);

  const handleExport = () => {
    exportReportAsPDF('department-allocation-report', 'Department Allocation Report');
    toast.success('Report exported successfully');
  };

  const totalHours = data.reduce((sum, item) => sum + (typeof item.value === 'number' ? item.value : 0), 0);

  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (!data.length) return <div className="p-8 text-center text-muted-foreground">No overtime data available.</div>;

  return (
    <div className="space-y-6" id={exportMode ? 'department-allocation-report-gen' : undefined}>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Department Allocation</h2>
          <p className="text-muted-foreground">Overtime distribution by department</p>
        </div>
        {!exportMode && (
          <Button onClick={handleExport} variant="outline" className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            Export
          </Button>
        )}
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Visual Distribution</CardTitle>
            <CardDescription>Overtime hours by department</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Department Breakdown</CardTitle>
            <CardDescription>Detailed overtime allocation</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.map((dept, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex justify-between">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3" 
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      />
                      <span className="font-medium">{dept.name}</span>
                    </div>
                    <span className="text-sm">{dept.value} hours ({dept.percentage}%)</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="h-2 rounded-full" 
                      style={{ 
                        width: `${dept.percentage}%`,
                        backgroundColor: COLORS[index % COLORS.length]
                      }}
                    />
                  </div>
                </div>
              ))}
              <div className="pt-4 border-t mt-4">
                <div className="flex justify-between font-bold">
                  <span>Total Overtime</span>
                  <span>{totalHours.toFixed(1)} hours</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Detailed Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-muted">
                <th className="border p-2 text-left">Department</th>
                <th className="border p-2 text-left">Hours</th>
                <th className="border p-2 text-left">Percentage</th>
                <th className="border p-2 text-left">Avg. Per Employee</th>
              </tr>
            </thead>
            <tbody>
              {data.map((dept, index) => (
                <tr key={index}>
                  <td className="border p-2">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3" 
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      />
                      {dept.name}
                    </div>
                  </td>
                  <td className="border p-2">{dept.value}h</td>
                  <td className="border p-2">{dept.percentage}%</td>
                  <td className="border p-2">{dept.avgPerEmployee !== null ? `${dept.avgPerEmployee}h` : '-'}</td>
                </tr>
              ))}
              <tr className="font-bold">
                <td className="border p-2">Total</td>
                <td className="border p-2">{totalHours.toFixed(1)}h</td>
                <td className="border p-2">100%</td>
                <td className="border p-2">-</td>
              </tr>
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
};

export default DepartmentAllocationReport;

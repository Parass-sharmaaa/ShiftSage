import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, TooltipProps } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Download } from 'lucide-react'
import { toast } from 'sonner'
import { exportReportAsPDF } from '@/utils/reportUtils'
import { supabase } from '@/integrations/supabase/client'
import { format as formatDate } from 'date-fns';
import { ValueType, NameType } from 'recharts/types/component/DefaultTooltipContent'

// Department colors
const COLORS = [
  '#4F46E5', '#38BDF8', '#8B5CF6', '#EC4899', '#F97316', '#A3E635',
  '#F59E42', '#F43F5E', '#10B981', '#6366F1', '#FBBF24', '#3B82F6',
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

const CustomTooltip = ({ active, payload }: TooltipProps<ValueType, NameType>) => {
  if (active && payload && payload.length) {
    const item = payload[0].payload as DepartmentData;
    return (
      <div className="bg-white p-4 border rounded-md shadow-md">
        <p className="font-bold mb-2">{payload[0].name}</p>
        <div className="flex items-center justify-between gap-4">
          <span>Hours:</span>
          <span className="font-medium">{payload[0].value}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span>Percentage:</span>
          <span className="font-medium">{item.percentage}%</span>
        </div>
        {item.avgPerEmployee !== null && (
          <div className="flex items-center justify-between gap-4">
            <span>Avg/Employee:</span>
            <span className="font-medium">{item.avgPerEmployee}h</span>
          </div>
        )}
      </div>
    )
  }
  return null
}

const DepartmentAllocationReport = ({ exportMode = false, startDate, endDate, department }: DepartmentAllocationReportProps) => {
  const [data, setData] = useState<DepartmentData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      // console.log('[DepartmentAllocationReport] useEffect - exportMode:', exportMode, 'startDate:', startDate, 'endDate:', endDate, 'department:', department);
      try {
        // First get all departments to ensure we have complete list
        const { data: departments, error: deptError } = await supabase
          .from('departments')
          .select('name')
          .eq('is_del', 'N')
          .order('name')
        
        if (deptError || !departments) {
          console.error('Error fetching departments:', deptError)
          toast.error('Failed to fetch departments')
          setData([])
          setLoading(false)
          return
        }

        // Fetch all employees to calculate per-employee averages
        const { data: employees, error: empError } = await supabase
          .from('employees')
          .select('department')
          .not('department', 'is', null)
        
        if (empError) {
          console.error('Error fetching employees:', empError)
          toast.error('Failed to fetch employee data')
          setData([])
          setLoading(false)
          return
        }

        // Count employees per department
        const empCountMap: Record<string, number> = {}
        employees?.forEach(emp => {
          if (!emp.department) return
          empCountMap[emp.department] = (empCountMap[emp.department] || 0) + 1
        })

        // Now fetch overtime requests
        let query = supabase
          .from('overtime_requests')
          .select('department, hours')
          .eq('status', 'approved') // Only show approved requests

        if (department && department !== 'all') {
          query = query.eq('department', department)
        }
        if (startDate) {
          query = query.gte('date', formatDate(startDate, 'yyyy-MM-dd'))
        }
        if (endDate) {
          query = query.lte('date', formatDate(endDate, 'yyyy-MM-dd'))
        }

        const { data: overtimeRequests, error: overtimeError } = await query

        if (overtimeError || !overtimeRequests) {
          console.error('Error fetching overtime requests:', overtimeError)
          toast.error('Failed to fetch overtime data')
          setData([])
          setLoading(false)
          return
        }

        // Aggregate hours by department
        const deptHours: Record<string, number> = {}
        overtimeRequests.forEach(req => {
          if (!req.department) return
          deptHours[req.department] = (deptHours[req.department] || 0) + Number(req.hours || 0)
        })

        // Calculate total hours for percentage calculation
        const totalHours = Object.values(deptHours).reduce((sum, hours) => sum + hours, 0)

        // Prepare data for chart
        const chartData: DepartmentData[] = departments
          .map(dept => {
            const hours = deptHours[dept.name] || 0
            const empCount = empCountMap[dept.name] || 0
            return {
              name: dept.name,
              value: Number(hours.toFixed(1)),
              percentage: totalHours ? Number(((hours / totalHours) * 100).toFixed(1)) : 0,
              avgPerEmployee: empCount ? Number((hours / empCount).toFixed(1)) : null
            }
          })
          .filter(d => d.value > 0) // Only show departments with overtime
          .sort((a, b) => b.value - a.value) // Sort by hours in descending order

        setData(chartData)
      } catch (error) {
        console.error('Error in fetchData:', error)
        toast.error('An error occurred while fetching data')
        setData([])
      } finally {
        setLoading(false)
      }
    };
    fetchData();
  }, [startDate, endDate, department]);

  const handleUiExport = () => {
    exportReportAsPDF('department-allocation-report-view', 'Department Allocation Report');
    toast.success('Report export initiated successfully');
  };

  const reportInnerContent = () => {
    if (loading) return <div className="p-8 text-center">Loading report content...</div>;
    if (!data.length) return <div className="p-8 text-center text-muted-foreground">No overtime data available for the selected criteria.</div>;

    const totalOvertimeHours = data.reduce((sum, item) => sum + item.value, 0);
    return (
      <>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Department Allocation</h2>
            <p className="text-muted-foreground">Approved overtime distribution by department</p>
          </div>
          {!exportMode && (
            <Button onClick={handleUiExport} variant="outline" className="flex items-center gap-2">
              <Download className="h-4 w-4" />
              Export
            </Button>
          )}
        </div>
        <div className="grid md:grid-cols-2 gap-6 overflow-x-auto min-w-[900px]">
          <Card>
            <CardHeader>
              <CardTitle>Visual Distribution</CardTitle>
              <CardDescription>Overtime hours by department</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height={300}>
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
                          className="w-3 h-3 rounded-sm"
                          style={{ backgroundColor: COLORS[index % COLORS.length] }}
                        />
                        <span className="font-medium">{dept.name}</span>
                      </div>
                      <span className="text-sm">{dept.value} hours ({dept.percentage}%)</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2.5">
                      <div 
                        className="h-2.5 rounded-full" 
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
                    <span>{totalOvertimeHours.toFixed(1)} hours</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Detailed Breakdown Table</CardTitle>
            <CardDescription>All department overtime figures</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <style>
                {`
                  .no-break-inside {
                    page-break-inside: avoid !important;
                    break-inside: avoid-page !important;
                  }
                `}
              </style>
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-muted">
                    <th className="border p-2 text-left font-semibold">Department</th>
                    <th className="border p-2 text-left font-semibold">Hours</th>
                    <th className="border p-2 text-left font-semibold">Percentage</th>
                    <th className="border p-2 text-left font-semibold">Avg. Per Employee</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((dept, index) => (
                    <tr key={index} className="hover:bg-muted/50 no-break-inside">
                      <td className="border p-2">
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-3 h-3 rounded-sm" 
                            style={{ backgroundColor: COLORS[index % COLORS.length] }}
                          />
                          {dept.name}
                        </div>
                      </td>
                      <td className="border p-2">{dept.value.toFixed(1)}h</td>
                      <td className="border p-2">{dept.percentage.toFixed(1)}%</td>
                      <td className="border p-2">{dept.avgPerEmployee !== null ? `${dept.avgPerEmployee.toFixed(1)}h` : 'N/A'}</td>
                    </tr>
                  ))}
                  <tr className="font-bold bg-muted/80 no-break-inside">
                    <td className="border p-2">Total</td>
                    <td className="border p-2">{totalOvertimeHours.toFixed(1)}h</td>
                    <td className="border p-2">{data.length > 0 ? '100.0%' : '0.0%'}</td>
                    <td className="border p-2">-</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </>
    );
  };

  if (exportMode) {
    return (
      <div id="department-allocation-report-gen" className="p-4 bg-white">
        {reportInnerContent()}
      </div>
    );
  } else {
    return (
      <div className="space-y-6" id="department-allocation-report-view">
        {reportInnerContent()}
      </div>
    );
  }
};

export default DepartmentAllocationReport;

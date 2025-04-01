
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Download } from 'lucide-react'
import { toast } from 'sonner'
import { exportReportAsPDF } from '@/utils/reportUtils'

const mockDepartmentData = [
  { name: 'Assembly', value: 132.5, percentage: 28.9 },
  { name: 'Packaging', value: 98.2, percentage: 21.4 },
  { name: 'Logistics', value: 76.8, percentage: 16.7 },
  { name: 'Quality', value: 65.2, percentage: 14.2 },
  { name: 'Maintenance', value: 46.7, percentage: 10.2 },
  { name: 'Admin', value: 40, percentage: 8.7 }
]

// Department colors
const COLORS = ['#4F46E5', '#38BDF8', '#8B5CF6', '#EC4899', '#F97316', '#A3E635']

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-4 border rounded-md shadow-md">
        <p className="font-bold">{payload[0].name}</p>
        <p className="text-sm">Hours: <span className="font-medium">{payload[0].value}</span></p>
        <p className="text-sm">Percentage: <span className="font-medium">{payload[0].payload.percentage}%</span></p>
      </div>
    )
  }
  return null
}

const DepartmentAllocationReport = () => {
  const handleExport = () => {
    exportReportAsPDF('department-allocation-report', 'Department Allocation Report')
    toast.success('Report exported successfully')
  }

  // Calculate total hours
  const totalHours = mockDepartmentData.reduce((sum, item) => sum + item.value, 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Department Allocation</h2>
          <p className="text-muted-foreground">Overtime distribution by department</p>
        </div>
        <Button onClick={handleExport} variant="outline" className="flex items-center gap-2">
          <Download className="h-4 w-4" />
          Export
        </Button>
      </div>

      <div id="department-allocation-report" className="space-y-6">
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
                      data={mockDepartmentData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {mockDepartmentData.map((entry, index) => (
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
                {mockDepartmentData.map((dept, index) => (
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
                  <th className="border p-2 text-left">Cost ($)</th>
                  <th className="border p-2 text-left">Avg. Per Employee</th>
                </tr>
              </thead>
              <tbody>
                {mockDepartmentData.map((dept, index) => (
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
                    <td className="border p-2">${(dept.value * 35).toFixed(2)}</td>
                    <td className="border p-2">{(dept.value / (index + 5)).toFixed(1)}h</td>
                  </tr>
                ))}
                <tr className="font-bold">
                  <td className="border p-2">Total</td>
                  <td className="border p-2">{totalHours.toFixed(1)}h</td>
                  <td className="border p-2">100%</td>
                  <td className="border p-2">${(totalHours * 35).toFixed(2)}</td>
                  <td className="border p-2">-</td>
                </tr>
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default DepartmentAllocationReport


import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, TooltipProps } from 'recharts'
import { ValueType, NameType } from 'recharts/types/component/DefaultTooltipContent'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Download } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { exportReportAsPDF } from '@/utils/reportUtils'
import { format as formatDate } from 'date-fns'

const mockDailyData = [
  {
    date: '2025-03-25',
    Assembly: 18.5,
    Packaging: 12,
    Logistics: 8.5,
    Quality: 6,
    Maintenance: 5,
    Admin: 3,
    total: 53
  },
  {
    date: '2025-03-26',
    Assembly: 20,
    Packaging: 14.5,
    Logistics: 10,
    Quality: 7.5,
    Maintenance: 6.5,
    Admin: 4,
    total: 62.5
  },
  {
    date: '2025-03-27',
    Assembly: 22.5,
    Packaging: 16,
    Logistics: 12.5,
    Quality: 9,
    Maintenance: 7,
    Admin: 5.5,
    total: 72.5
  },
  {
    date: '2025-03-28',
    Assembly: 25,
    Packaging: 18.5,
    Logistics: 15,
    Quality: 12.5,
    Maintenance: 8.5,
    Admin: 6,
    total: 85.5
  },
  {
    date: '2025-03-29',
    Assembly: 28,
    Packaging: 20,
    Logistics: 16.5,
    Quality: 14,
    Maintenance: 10,
    Admin: 7.5,
    total: 96
  },
  {
    date: '2025-03-30',
    Assembly: 18.5,
    Packaging: 17.2,
    Logistics: 14.3,
    Quality: 16.2,
    Maintenance: 9.7,
    Admin: 14,
    total: 89.9
  }
]

// Department colors
const colors = {
  Assembly: '#4F46E5',
  Packaging: '#38BDF8',
  Logistics: '#8B5CF6',
  Quality: '#EC4899',
  Maintenance: '#F97316',
  Admin: '#A3E635'
}

const CustomTooltip = ({ active, payload, label }: TooltipProps<ValueType, NameType>) => {
  if (active && payload && payload.length) {
    const dateLabel = new Date(label).toLocaleDateString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    })

    return (
      <div className="bg-white p-4 border rounded-md shadow-md">
        <p className="font-bold mb-2">Date: {dateLabel}</p>
        {payload.map((entry, index) => (
          entry.name !== 'total' && (
            <div key={`item-${index}`} className="flex items-center justify-between gap-4">
              <div className="flex items-center">
                <div 
                  className="w-3 h-3 mr-2" 
                  style={{ backgroundColor: entry.color }}
                />
                <span>{entry.name}: </span>
              </div>
              <span className="font-medium">{entry.value} hours</span>
            </div>
          )
        ))}
      </div>
    )
  }

  return null
}

const DailyOvertimeReport = () => {
  const [hoveredDay, setHoveredDay] = useState<string | null>(null)

  const handleExport = () => {
    exportReportAsPDF('daily-overtime-report', 'Daily Overtime Summary')
    toast.success('Report exported successfully')
  }

  const handleMouseOver = (data: any) => {
    setHoveredDay(data.activeLabel)
  }

  const handleMouseLeave = () => {
    setHoveredDay(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Daily Overtime Summary</h2>
          <p className="text-muted-foreground">Overtime hours by day for the selected period</p>
        </div>
        <Button onClick={handleExport} variant="outline" className="flex items-center gap-2">
          <Download className="h-4 w-4" />
          Export
        </Button>
      </div>

      <div id="daily-overtime-report" className="space-y-6">
        <div className="h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={mockDailyData}
              margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              stackOffset="sign"
              onMouseMove={handleMouseOver}
              onMouseLeave={handleMouseLeave}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis unit="h" />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar dataKey="Assembly" stackId="a" fill={colors.Assembly} />
              <Bar dataKey="Packaging" stackId="a" fill={colors.Packaging} />
              <Bar dataKey="Logistics" stackId="a" fill={colors.Logistics} />
              <Bar dataKey="Quality" stackId="a" fill={colors.Quality} />
              <Bar dataKey="Maintenance" stackId="a" fill={colors.Maintenance} />
              <Bar dataKey="Admin" stackId="a" fill={colors.Admin} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-muted">
                <th className="border p-2 text-left">Date</th>
                <th className="border p-2 text-left">Assembly</th>
                <th className="border p-2 text-left">Packaging</th>
                <th className="border p-2 text-left">Logistics</th>
                <th className="border p-2 text-left">Quality</th>
                <th className="border p-2 text-left">Maintenance</th>
                <th className="border p-2 text-left">Admin</th>
                <th className="border p-2 text-left">Total</th>
              </tr>
            </thead>
            <tbody>
              {mockDailyData.map((row, index) => (
                <tr key={index} className={hoveredDay === row.date ? "bg-muted/50" : ""}>
                  <td className="border p-2">{row.date}</td>
                  <td className="border p-2">{row.Assembly}h</td>
                  <td className="border p-2">{row.Packaging}h</td>
                  <td className="border p-2">{row.Logistics}h</td>
                  <td className="border p-2">{row.Quality}h</td>
                  <td className="border p-2">{row.Maintenance}h</td>
                  <td className="border p-2">{row.Admin}h</td>
                  <td className="border p-2 font-medium">{row.total}h</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default DailyOvertimeReport

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, TooltipProps } from 'recharts'
import { ValueType, NameType } from 'recharts/types/component/DefaultTooltipContent'
import { Button } from '@/components/ui/button'
import { Download } from 'lucide-react'
import { useState, useEffect } from 'react'
import { toast } from 'sonner'
import { exportReportAsPDF } from '@/utils/reportUtils'
import { format as formatDate } from 'date-fns'
import { supabase } from '@/integrations/supabase/client'

const COLOR_PALETTE = [
  '#4F46E5', '#38BDF8', '#8B5CF6', '#EC4899', '#F97316', '#A3E635',
  '#F59E42', '#F43F5E', '#10B981', '#6366F1', '#FBBF24', '#3B82F6',
]

interface DailyOvertimeReportProps {
  exportMode?: boolean;
  startDate?: Date;
  endDate?: Date;
  department?: string;
}

interface OvertimeDataRow {
  date: string;
  total: number;
  [department: string]: string | number; // For dynamic department columns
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

const DailyOvertimeReport = ({ exportMode = false, startDate, endDate, department }: DailyOvertimeReportProps) => {
  const [data, setData] = useState<OvertimeDataRow[]>([])
  const [loading, setLoading] = useState(true)
  const [hoveredDay, setHoveredDay] = useState<string | null>(null)
  const [departmentList, setDepartmentList] = useState<string[]>([])
  const [colors, setColors] = useState<Record<string, string>>({})

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        // First get all departments to ensure we have complete list
        const { data: departments, error: deptError } = await supabase
          .from('departments')
          .select('name')
          .order('name')
        
        if (deptError || !departments) {
          console.error('Error fetching departments:', deptError)
          toast.error('Failed to fetch departments')
          setLoading(false)
          return
        }

        // Build department list from DB
        const deptNames = Array.from(new Set(departments.map(d => d.name))).sort()
        setDepartmentList(deptNames)
        
        // Assign colors to departments
        const colorMap: Record<string, string> = {}
        deptNames.forEach((dept, idx) => {
          colorMap[dept] = COLOR_PALETTE[idx % COLOR_PALETTE.length]
        })
        setColors(colorMap)

        // Now fetch overtime requests
        let query = supabase
          .from('overtime_requests')
          .select('department, date, hours')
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

        // Get unique dates and sort them
        const dateSet = new Set<string>()
        overtimeRequests.forEach(req => {
          if (req.date) dateSet.add(req.date)
        })
        const sortedDates = Array.from(dateSet).sort()

        // Build data rows per date with all departments initialized to 0
        const rows = sortedDates.map(date => {
          const row: OvertimeDataRow = { 
            date, 
            total: 0,
            ...Object.fromEntries(deptNames.map(dept => [dept, 0]))
          }

          // Sum up hours for each department on this date
          overtimeRequests.forEach(req => {
            if (req.date === date && req.department && deptNames.includes(req.department)) {
              const hours = Number(req.hours) || 0
              row[req.department] = Number(row[req.department] || 0) + hours
              row.total = Number(row.total || 0) + hours
            }
          })

          return row
        })

        setData(rows)
      } catch (error) {
        console.error('Error in fetchData:', error)
        toast.error('An error occurred while fetching data')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [startDate, endDate, department])

  const handleExport = () => {
    exportReportAsPDF('daily-overtime-report', 'Daily Overtime Summary')
    toast.success('Report exported successfully')
  }

  const handleMouseOver = (data: { activeLabel?: string }) => {
    if (data.activeLabel) setHoveredDay(data.activeLabel)
  }

  const handleMouseLeave = () => {
    setHoveredDay(null)
  }

  if (loading) return <div className="p-8 text-center">Loading...</div>
  if (!data.length) return <div className="p-8 text-center text-muted-foreground">No overtime data available.</div>

  return (
    <div className="space-y-6" id={exportMode ? 'daily-overtime-report-gen' : 'daily-overtime-report'}>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Daily Overtime Summary</h2>
          <p className="text-muted-foreground">Approved overtime hours by day for the selected period</p>
        </div>
        {!exportMode && (
          <Button onClick={handleExport} variant="outline" className="flex items-center gap-2">
            <Download className="h-4 w-4" />
            Export
          </Button>
        )}
      </div>
      <div className="h-[400px] w-full">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart
            data={data}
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
            {departmentList.map(dept => (
              <Bar key={dept} dataKey={dept} stackId="a" fill={colors[dept]} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-muted">
              <th className="border p-2 text-left">Date</th>
              {departmentList.map(dept => (
                <th key={dept} className="border p-2 text-left">{dept}</th>
              ))}
              <th className="border p-2 text-left">Total</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row, index) => (
              <tr key={index} className={hoveredDay === row.date ? "bg-muted/50" : ""}>
                <td className="border p-2">{row.date}</td>
                {departmentList.map(dept => (
                  <td key={dept} className="border p-2">{Number(row[dept]).toFixed(1)}</td>
                ))}
                <td className="border p-2 font-medium">{row.total.toFixed(1)}h</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default DailyOvertimeReport

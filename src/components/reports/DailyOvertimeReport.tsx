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
    const dateLabel = label ? new Date(label).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    }) : 'N/A';
    return (
      <div className="bg-background p-3 border rounded-md shadow-lg text-sm">
        <p className="font-bold mb-2 text-foreground">Date: {dateLabel}</p>
        {payload.map((entry, index) => (
          entry.name !== 'total' && entry.value !== 0 && (
            <div key={`item-${index}`} className="flex items-center justify-between gap-3">
              <div className="flex items-center">
                <div 
                  className="w-2.5 h-2.5 mr-1.5 rounded-sm"
                  style={{ backgroundColor: entry.color || COLOR_PALETTE[index % COLOR_PALETTE.length] }}
                />
                <span className="text-muted-foreground">{entry.name}: </span>
              </div>
              <span className="font-medium text-foreground">{Number(entry.value).toFixed(1)} hours</span>
            </div>
          )
        ))}
        <div className="mt-1 pt-1 border-t flex items-center justify-between gap-3">
            <span className="font-semibold text-foreground">Total:</span>
            <span className="font-bold text-foreground">
                {payload.reduce((sum, entry) => sum + (entry.name !== 'total' ? Number(entry.value) : 0), 0).toFixed(1)} hours
            </span>
        </div>
      </div>
    );
  }
  return null;
}

const DailyOvertimeReport = ({ exportMode = false, startDate, endDate, department }: DailyOvertimeReportProps) => {
  const [data, setData] = useState<OvertimeDataRow[]>([])
  const [loading, setLoading] = useState(true)
  const [departmentList, setDepartmentList] = useState<string[]>([])
  const [colors, setColors] = useState<Record<string, string>>({})

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      // console.log('[DailyOvertimeReport] useEffect - exportMode:', exportMode, 'startDate:', startDate, 'endDate:', endDate, 'department:', department);
      try {
        const { data: depts, error: deptError } = await supabase
          .from('departments')
          .select('name')
          .eq('is_del', 'N')
          .order('name')
        
        if (deptError || !depts) {
          console.error('Error fetching departments:', deptError)
          toast.error('Failed to fetch departments for report')
          setDepartmentList([])
          setData([])
          setLoading(false)
          return
        }

        const deptNames = Array.from(new Set(depts.map(d => d.name))).sort()
        setDepartmentList(deptNames)
        
        const colorMap: Record<string, string> = {}
        deptNames.forEach((dept, idx) => {
          colorMap[dept] = COLOR_PALETTE[idx % COLOR_PALETTE.length]
        })
        setColors(colorMap)

        let query = supabase
          .from('overtime_requests')
          .select('department, date, hours')
          .eq('status', 'approved')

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
          toast.error('Failed to fetch overtime data for report')
          setData([])
          setLoading(false)
          return
        }

        const dateSet = new Set<string>()
        overtimeRequests.forEach(req => {
          if (req.date) dateSet.add(req.date)
        })
        const sortedDates = Array.from(dateSet).sort((a, b) => new Date(a).getTime() - new Date(b).getTime())

        const rows = sortedDates.map(date => {
          const row: OvertimeDataRow = { 
            date: formatDate(new Date(date), 'MMM dd, yyyy'),
            total: 0,
            ...Object.fromEntries(deptNames.map(dept => [dept, 0]))
          }
          overtimeRequests.forEach(req => {
            if (req.date === date && req.department && deptNames.includes(req.department)) {
              const hours = Number(req.hours) || 0
              row[req.department] = (Number(row[req.department]) || 0) + hours
              row.total = (Number(row.total) || 0) + hours
            }
          })
          return row
        })
        setData(rows)
      } catch (error) {
        console.error('Error in fetchData for DailyOvertimeReport:', error)
        toast.error('An error occurred while fetching daily overtime data')
        setData([])
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [startDate, endDate, department, exportMode])

  const handleUiExport = () => {
    exportReportAsPDF('daily-overtime-report-view', 'Daily Overtime Summary')
    toast.success('Report export initiated successfully')
  }

  const reportInnerContent = () => {
    if (loading) return <div className="p-8 text-center">Loading report content...</div>
    if (!data.length) return <div className="p-8 text-center text-muted-foreground">No daily overtime data available for the selected criteria.</div>

    return (
      <>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Daily Overtime Summary</h2>
            <p className="text-muted-foreground">Approved overtime hours by day for the selected period</p>
          </div>
          {!exportMode && (
            <Button onClick={handleUiExport} variant="outline" className="flex items-center gap-2">
              <Download className="h-4 w-4" />
              Export
            </Button>
          )}
        </div>
        <div className="h-[450px] w-full mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 5, right: 20, left: 0, bottom: 50 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="date"
                angle={-45}
                textAnchor="end"
                height={70}
                interval={0}
                minTickGap={20}
                tickFormatter={(tickValue: string) => formatDate(new Date(tickValue), 'MMM dd')}
                tick={{ fontSize: '0.75rem' }}
              />
              <YAxis unit="h" tick={{ fontSize: '0.8rem' }} width={40}/>
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'hsl(var(--muted-foreground) / 0.1)' }}/>
              <Legend wrapperStyle={{ paddingTop: '20px' }} />
              {departmentList.map(dept => (
                <Bar key={dept} dataKey={dept} stackId="a" fill={colors[dept]} radius={[4, 4, 0, 0]} barSize={20} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="overflow-x-auto mt-6">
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
                <th className="border p-2 text-left font-semibold">Date</th>
                {departmentList.map(dept => (
                  <th key={dept} className="border p-2 text-left font-semibold">{dept}</th>
                ))}
                <th className="border p-2 text-left font-semibold">Total</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row, index) => (
                <tr key={index} className="hover:bg-muted/50 no-break-inside">
                  <td className="border p-2 whitespace-nowrap">{row.date}</td>
                  {departmentList.map(dept => (
                    <td key={dept} className="border p-2">{Number(row[dept]).toFixed(1)}h</td>
                  ))}
                  <td className="border p-2 font-medium">{Number(row.total).toFixed(1)}h</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>
    )
  }

  if (exportMode) {
    return (
      <div id="daily-overtime-report-gen" className="p-4 bg-white">
        {reportInnerContent()}
      </div>
    )
  } else {
    return (
      <div className="space-y-6" id="daily-overtime-report-view">
        {reportInnerContent()}
      </div>
    )
  }
}

export default DailyOvertimeReport

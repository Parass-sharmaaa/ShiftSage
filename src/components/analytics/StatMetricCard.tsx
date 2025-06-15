import { Clock, BarChart, MousePointerClick, CheckCircle, AlertTriangle } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface StatMetricCardProps {
  title: React.ReactNode
  value: string | number
  trend?: {
    value: number
    label: string
    isPositive?: boolean
  }
  icon: 'hours' | 'productivity' | 'approval' | 'check' | 'alert'
  className?: string
}

const StatMetricCard = ({ title, value, trend, icon, className }: StatMetricCardProps) => {
  const getIcon = () => {
    switch (icon) {
      case 'hours':
        return <Clock className="h-5 w-5 text-muted-foreground" />
      case 'productivity':
        return <BarChart className="h-5 w-5 text-muted-foreground" />
      case 'approval':
        return <MousePointerClick className="h-5 w-5 text-muted-foreground" />
      case 'check':
        return <CheckCircle className="h-5 w-5 text-muted-foreground" />
      case 'alert':
        return <AlertTriangle className="h-5 w-5 text-muted-foreground" />
      default:
        return null
    }
  }

  const getTrendIndicator = () => {
    if (!trend) return null
    
    let color = "text-gray-500"
    let prefix = ""
    
    if (trend.isPositive !== undefined) {
      color = trend.isPositive ? "text-green-600" : "text-red-600"
      prefix = trend.isPositive ? "+" : ""
    }
    
    return (
      <p className={cn("text-sm mt-1 whitespace-nowrap truncate", color)}>
        {prefix}{trend.value}% {trend.label}
      </p>
    )
  }
  
  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardContent className="p-6">
        <div className="flex items-center gap-2 mb-2 text-sm text-muted-foreground">
          {getIcon()}
          {title}
        </div>
        
        <div className="flex flex-col">
          <span className="text-3xl font-bold">{value}</span>
          {getTrendIndicator()}
        </div>
      </CardContent>
    </Card>
  )
}

export default StatMetricCard

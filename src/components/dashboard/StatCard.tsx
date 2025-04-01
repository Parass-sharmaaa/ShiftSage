
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface StatCardProps {
  title: string
  value: string | number
  description?: string
  icon?: React.ReactNode
  trend?: {
    value: number
    isPositive: boolean
  }
  className?: string
  valueClassName?: string
}

export function StatCard({
  title,
  value,
  description,
  icon,
  trend,
  className,
  valueClassName
}: StatCardProps) {
  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        {icon && (
          <div className="p-2 bg-primary/10 rounded-full">
            <div className="w-4 h-4 text-primary">{icon}</div>
          </div>
        )}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold mb-1 flex items-center">
          <span className={cn("text-foreground", valueClassName)}>
            {value}
          </span>
          {trend && (
            <span
              className={cn(
                "ml-2 text-xs font-medium flex items-center rounded-full px-1.5 py-0.5",
                trend.isPositive ? "text-status-approved bg-status-approved/10" : "text-status-rejected bg-status-rejected/10"
              )}
            >
              {trend.isPositive ? "↑" : "↓"}
              {trend.value}%
            </span>
          )}
        </div>
        {description && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
      </CardContent>
    </Card>
  )
}

export default StatCard

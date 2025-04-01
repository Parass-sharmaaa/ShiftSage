
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { LucideIcon } from "lucide-react"

interface StatCardProps {
  title: string
  value: string | number
  description?: string
  icon?: React.ReactNode
  trend?: {
    value: number
    label: string
    isPositive?: boolean
  }
  className?: string
  valueClassName?: string
  iconBgClassName?: string
}

export function StatCard({
  title,
  value,
  description,
  icon,
  trend,
  className,
  valueClassName,
  iconBgClassName
}: StatCardProps) {
  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-3">
          <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
          {icon && (
            <div className={cn("p-2 rounded-full", iconBgClassName || "bg-primary/10")}>
              <div className="w-4 h-4 text-primary">{icon}</div>
            </div>
          )}
        </div>
        
        <div className="space-y-1">
          <div className={cn("text-3xl font-bold", valueClassName)}>
            {value}
          </div>
          
          {trend && (
            <div className="flex items-center text-sm">
              <span
                className={cn(
                  "text-sm",
                  trend.isPositive !== false ? "text-green-600" : "text-red-600"
                )}
              >
                {trend.isPositive !== false ? "+" : ""}
                {trend.value}
              </span>
              <span className="text-muted-foreground ml-1">
                {trend.label}
              </span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export default StatCard

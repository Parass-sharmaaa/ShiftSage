import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { motion } from "framer-motion"
import { ArrowDownIcon, ArrowUpIcon } from "lucide-react";
import { cva } from "class-variance-authority";

const iconVariants = cva(
  "p-2.5 rounded-xl flex items-center justify-center shadow-sm",
  {
    variants: {
      variant: {
        primary: "bg-gradient-to-br from-primary/20 to-primary/10 text-primary border border-primary/10",
        success: "bg-gradient-to-br from-green-50 to-emerald-50 text-emerald-600 border border-emerald-200/50",
        warning: "bg-gradient-to-br from-amber-50 to-yellow-50 text-amber-600 border border-amber-200/50",
        danger: "bg-gradient-to-br from-red-50 to-rose-50 text-red-600 border border-red-200/50",
        info: "bg-gradient-to-br from-blue-50 to-sky-50 text-blue-600 border border-blue-200/50",
      }
    },
    defaultVariants: {
      variant: "primary",
    }
  }
);

interface StatCardProps {
  title: string
  value: string | number
  icon?: React.ReactNode
  trend?: {
    value: number
    label: string
    isPositive?: boolean
  }
  className?: string
  valueClassName?: string
  iconVariant?: "primary" | "success" | "warning" | "danger" | "info"
}

export function StatCard({
  title,
  value,
  icon,
  trend,
  className,
  valueClassName,
  iconVariant = "primary"
}: StatCardProps) {
  return (
    <motion.div
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative h-full"
    >
      <Card className={cn(
        "overflow-hidden h-full border-background/20 shadow-md hover:shadow-lg transition-all duration-200",
        className
      )}>
        <CardContent className="p-6 relative">
          <div className="flex flex-col h-full">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-sm font-medium tracking-tight text-muted-foreground mb-1.5">{title}</h3>
                <motion.div 
                  className={cn("text-3xl font-bold tracking-tight", valueClassName)}
                  initial={{ scale: 0.95 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 10, delay: 0.1 }}
                >
                  {value}
                </motion.div>
              </div>
              
              {icon && (
                <motion.div 
                  className={cn(iconVariants({ variant: iconVariant }))}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 10, delay: 0.1 }}
                >
                  {icon}
                </motion.div>
              )}
            </div>
            
            {trend && (
              <motion.div 
                className="flex items-center text-sm mt-auto"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <span
                  className={cn(
                    "flex items-center gap-1 font-medium px-2 py-1 rounded-full text-xs",
                    trend.isPositive !== false 
                      ? "bg-green-50 text-green-600" 
                      : "bg-red-50 text-red-600"
                  )}
                >
                  {trend.isPositive !== false ? (
                    <ArrowUpIcon className="h-3 w-3" />
                  ) : (
                    <ArrowDownIcon className="h-3 w-3" />
                  )}
                  {trend.isPositive !== false ? "+" : ""}
                  {trend.value}
                </span>
                <span className="text-muted-foreground ml-1.5 text-xs">
                  {trend.label}
                </span>
              </motion.div>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  )
}

export default StatCard

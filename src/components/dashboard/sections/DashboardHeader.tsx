
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AlertCircle, RefreshCw, Wifi, WifiOff } from "lucide-react"
import { User } from "@/types"
import { Badge } from "@/components/ui/badge"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

interface DashboardHeaderProps {
  user: User
  error: string | null
  refreshing: boolean
  onRefresh: () => void
  isConnected?: boolean
}

const DashboardHeader = ({ 
  user, 
  error, 
  refreshing, 
  onRefresh,
  isConnected = false 
}: DashboardHeaderProps) => {
  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {user.name || user.email}
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Badge 
                  variant={isConnected ? "default" : "outline"} 
                  className={isConnected ? "bg-green-600" : "border-amber-500 text-amber-500"}
                >
                  {isConnected ? (
                    <Wifi className="h-3 w-3 mr-1" />
                  ) : (
                    <WifiOff className="h-3 w-3 mr-1" />
                  )}
                  {isConnected ? "Real-time" : "Offline"}
                </Badge>
              </TooltipTrigger>
              <TooltipContent>
                {isConnected 
                  ? "Real-time updates are active" 
                  : "Real-time updates are unavailable, use refresh button instead"}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          {!isConnected && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={onRefresh}
              disabled={refreshing}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          )}
        </div>
      </div>
      
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>
            {error}. Please try refreshing the page or contact support.
          </AlertDescription>
        </Alert>
      )}
    </>
  )
}

export default DashboardHeader

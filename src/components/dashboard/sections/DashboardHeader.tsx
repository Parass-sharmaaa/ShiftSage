
import { Button } from "@/components/ui/button";
import { User } from "@/types";
import { RefreshCw, Database, Clock, Signal } from "lucide-react";
import { Link } from "react-router-dom";

interface DashboardHeaderProps {
  user: User;
  error: string | null;
  refreshing: boolean;
  onRefresh: () => void;
  isConnected?: boolean;
}

export default function DashboardHeader({ 
  user, 
  error, 
  refreshing, 
  onRefresh,
  isConnected 
}: DashboardHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
          Welcome back{user?.firstName ? `, ${user.firstName}` : ''}
        </h1>
        <p className="text-muted-foreground">
          Here's an overview of overtime requests and department statistics.
        </p>
        {error && (
          <p className="text-red-600 mt-2">
            Error: {error}
          </p>
        )}
      </div>
      
      <div className="flex items-center gap-4">
        {isConnected ? (
          <div className="flex items-center text-sm text-green-600">
            <Signal className="h-4 w-4 mr-1" />
            <span>Real-time active</span>
          </div>
        ) : (
          <Button 
            variant="outline" 
            size="sm" 
            onClick={onRefresh} 
            disabled={refreshing}
          >
            {refreshing ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                Refreshing
              </>
            ) : (
              <>
                <RefreshCw className="mr-2 h-4 w-4" />
                Refresh
              </>
            )}
          </Button>
        )}
        
        <Button variant="default" size="sm" asChild>
          <Link to="/overtime">
            <Clock className="mr-2 h-4 w-4" />
            Request Overtime
          </Link>
        </Button>
      </div>
    </div>
  );
}

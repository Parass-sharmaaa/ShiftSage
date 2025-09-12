import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { useOvertime } from "@/contexts/overtime/useOvertime";
import { TrendingUp, Calendar } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { OvertimeStatus } from "@/types/enums";
import { getStatusColor } from "@/utils/statusUtils";

interface EmployeeOvertimeHistoryProps {
  employeeId: string;
}

export function EmployeeOvertimeHistory({ employeeId }: EmployeeOvertimeHistoryProps) {
  const { overtimeRequests } = useOvertime();
  const [, ] = useState(0);
  const [, ] = useState(0);
  const [, ] = useState(0);
  const [, ] = useState<string[]>([]);

  const now = new Date();
  const thirtyDaysAgo = new Date(now);
  thirtyDaysAgo.setDate(now.getDate() - 30);
  const ninetyDaysAgo = new Date(now);
  ninetyDaysAgo.setDate(now.getDate() - 90);
  const sixtyDaysAgo = new Date(now);
  sixtyDaysAgo.setDate(now.getDate() - 60);

  // Filter for approved overtime requests for this employee
  const employeeRequests = overtimeRequests.filter(req => req.employeeId === employeeId && req.status === OvertimeStatus.APPROVED);

  // Calculate hours in the last 30 days
  const last30Days = employeeRequests.filter(req => {
    const reqDate = new Date(req.date);
    return reqDate >= thirtyDaysAgo && reqDate <= now;
  });
  const hours30Days = last30Days.reduce((sum, req) => sum + req.hours, 0);

  // Calculate hours in the last 90 days
  const last90Days = employeeRequests.filter(req => {
    const reqDate = new Date(req.date);
    return reqDate >= ninetyDaysAgo && reqDate <= now;
  });
  const hours90Days = last90Days.reduce((sum, req) => sum + req.hours, 0);

  // Calculate hours 30-60 days ago for 
  const previous30Days = employeeRequests.filter(req => {
    const reqDate = new Date(req.date);
    return reqDate >= sixtyDaysAgo && reqDate < thirtyDaysAgo;
  });
  const hoursPrevious30Days = previous30Days.reduce((sum, req) => sum + req.hours, 0);

  // Calculate  percentage
  let Value = 0;
  if (hoursPrevious30Days > 0) {
    Value = Math.round((hours30Days - hoursPrevious30Days) / hoursPrevious30Days * 100);
  } else {
    Value = hours30Days > 0 ? 100 : 0;
  }

  // Get recent overtime dates (for visualization)
  const recentDates = employeeRequests.filter(req => {
    const reqDate = new Date(req.date);
    return reqDate >= ninetyDaysAgo && reqDate <= now;
  }).map(req => req.date).sort((a, b) => new Date(a).getTime() - new Date(b).getTime());

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Last 30 days overtime card */}
        <Card className="overflow-hidden">
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-muted-foreground">Total Overtime (30 days)</p>
                <p className="text-3xl font-bold">{hours30Days.toFixed(1)} hrs</p>
              </div>
              <div className={`px-2 py-1 rounded-md text-xs font-medium flex items-center ${Value >= 0 ? getStatusColor('positive', 'light') : getStatusColor('negative', 'light')}`}>
                <TrendingUp className={`h-3 w-3 mr-1 ${Value >= 0 ? '' : 'transform rotate-180'}`} />
                {Value >= 0 ? `+${Value}%` : `${Value}%`}
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-4">
              Trending {Value >= 0 ? 'up' : 'down'} compared to previous 30 days
            </p>
          </CardContent>
        </Card>

        {/* Last 90 days overtime card */}
        <Card>
          <CardContent className="p-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm text-muted-foreground">Total Overtime (90 days)</p>
                <p className="text-3xl font-bold">{hours90Days.toFixed(1)} hrs</p>
              </div>
              <Calendar className="h-5 w-5 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground mt-4">
              {recentDates.length > 0 ? `Last overtime: ${formatDistanceToNow(new Date(recentDates[recentDates.length - 1]), {
              addSuffix: true
            })}` : 'No overtime in the last 90 days'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Overtime History Visualization - Simple representation */}
    </div>
  );
}


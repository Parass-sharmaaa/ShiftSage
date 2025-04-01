
import { Clock, AlertCircle, DollarSign, Users, ClipboardList } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import StatCard from "@/components/dashboard/StatCard"
import { DashboardStats } from "@/types"

interface StatsCardsProps {
  loading: boolean
  stats: DashboardStats
}

const StatsCards = ({ loading, stats }: StatsCardsProps) => {
  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Skeleton className="h-[120px] w-full rounded-md" />
        <Skeleton className="h-[120px] w-full rounded-md" />
        <Skeleton className="h-[120px] w-full rounded-md" />
        <Skeleton className="h-[120px] w-full rounded-md" />
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <StatCard 
        title="Total Overtime Hours"
        value={stats.totalHours.toFixed(1)}
        icon={<Clock className="h-4 w-4" />}
        trend={{
          value: stats.totalHoursTrend ? Number(stats.totalHoursTrend.toFixed(1)) : 0,
          label: "from last month",
          isPositive: stats.totalHoursTrend ? stats.totalHoursTrend > 0 : undefined
        }}
      />
      <StatCard 
        title="Pending Approvals"
        value={stats.pendingRequests}
        icon={<ClipboardList className="h-4 w-4" />}
        trend={{
          value: 4,
          label: "since yesterday",
          isPositive: false
        }}
        iconBgClassName="bg-amber-100"
      />
      <StatCard 
        title="Cost"
        value={`$${(stats.approvedHours * 25).toLocaleString()}`}
        icon={<DollarSign className="h-4 w-4" />}
        trend={{
          value: stats.approvedHoursTrend ? Number(stats.approvedHoursTrend.toFixed(1)) : 0,
          label: "from last month",
          isPositive: stats.approvedHoursTrend ? stats.approvedHoursTrend > 0 : undefined
        }}
        iconBgClassName="bg-green-100"
      />
      <StatCard 
        title="Active Employees"
        value="573"
        icon={<Users className="h-4 w-4" />}
        trend={{
          value: 201,
          label: "since last year",
          isPositive: true
        }}
        iconBgClassName="bg-blue-100"
      />
    </div>
  );
};

export default StatsCards;
